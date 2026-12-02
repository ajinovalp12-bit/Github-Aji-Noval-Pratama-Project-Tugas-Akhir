<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Services\MidtransService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class CheckoutController extends Controller
{
    private function pastikanPelanggan(): void
    {
        abort_unless(
            auth()->check() && auth()->user()->role === 'pelanggan',
            403,
            'Halaman ini hanya dapat diakses pelanggan.'
        );
    }

    public function index(): InertiaResponse
    {
        $this->pastikanPelanggan();

        $keranjang = DB::table('keranjang')
            ->where('id_pengguna', auth()->id())
            ->first();

        abort_unless($keranjang !== null, 404, 'Keranjang belum tersedia.');

        abort_if(
            (bool) $keranjang->checkout_diproses,
            409,
            'Checkout sebelumnya masih diproses. Silakan periksa status pesanan.'
        );

        $items = DB::table('detail_keranjang as dk')
            ->leftJoin('produk as p', 'dk.id_produk', '=', 'p.id_produk')
            ->leftJoin('jasa as j', 'dk.id_jasa', '=', 'j.id_jasa')
            ->where('dk.id_keranjang', $keranjang->id_keranjang)
            ->select(
                'dk.id_detail_keranjang',
                'dk.jenis_item',
                'dk.jumlah',
                'dk.harga',
                'p.nama_produk',
                'p.status as status_produk',
                'p.stok',
                'j.nama_jasa',
                'j.status as status_jasa'
            )
            ->get()
            ->map(function ($item) {
                $item->nama_item = $item->jenis_item === 'produk'
                    ? $item->nama_produk
                    : $item->nama_jasa;

                $item->subtotal = (int) round((float) $item->harga)
                    * (int) $item->jumlah;

                $item->tersedia = $item->jenis_item === 'produk'
                    ? (
                        $item->status_produk === 'aktif'
                        && $item->stok >= $item->jumlah
                    )
                    : $item->status_jasa === 'aktif';

                return $item;
            });

        abort_if($items->isEmpty(), 404, 'Keranjang masih kosong.');

        return Inertia::render('customer/checkout/index', [
            'items' => $items,
            'total' => $items->sum('subtotal'),
            'pelanggan' => [
                'nama' => auth()->user()->name,
                'email' => auth()->user()->email,
                'nomor_telepon' => auth()->user()->phone,
            ],
        ]);
    }

    public function store(
        Request $request,
        MidtransService $midtrans
    ): Response|RedirectResponse {
        $this->pastikanPelanggan();

        $data = $request->validate([
            'alamat_penerima' => ['required', 'string', 'max:2000'],
            'nomor_telepon' => ['required', 'string', 'max:20'],
            'catatan' => ['nullable', 'string', 'max:2000'],
        ]);

        // Buat pesanan dan kunci keranjang dalam satu transaksi.
        $hasil = DB::transaction(function () use ($data) {
            $keranjang = DB::table('keranjang')
                ->where('id_pengguna', auth()->id())
                ->lockForUpdate()
                ->first();

            abort_unless(
                $keranjang !== null,
                404,
                'Keranjang tidak ditemukan.'
            );

            // Cegah checkout kedua dari keranjang yang sama.
            abort_if(
                (bool) $keranjang->checkout_diproses,
                409,
                'Checkout sedang diproses. Jangan membuat pesanan baru.'
            );

            $items = DB::table('detail_keranjang')
                ->where('id_keranjang', $keranjang->id_keranjang)
                ->lockForUpdate()
                ->get();

            abort_if($items->isEmpty(), 422, 'Keranjang masih kosong.');

            // Kunci keranjang sebelum membuat pesanan.
            DB::table('keranjang')
                ->where('id_keranjang', $keranjang->id_keranjang)
                ->update([
                    'checkout_diproses' => true,
                    'updated_at' => now(),
                ]);

            $detailPesanan = [];
            $itemMidtrans = [];
            $total = 0;
            $adaProduk = false;

            foreach ($items as $item) {
                if (
                    $item->jumlah < 1
                    || ($item->jenis_item === 'produk' && ! $item->id_produk)
                    || ($item->jenis_item === 'jasa' && ! $item->id_jasa)
                ) {
                    abort(422, 'Data item keranjang tidak valid.');
                }

                if ($item->jenis_item === 'produk') {
                    $produk = DB::table('produk')
                        ->where('id_produk', $item->id_produk)
                        ->lockForUpdate()
                        ->first();

                    abort_unless(
                        $produk !== null && $produk->status === 'aktif',
                        422,
                        'Ada produk yang sudah tidak tersedia.'
                    );

                    abort_if(
                        $produk->stok < $item->jumlah,
                        422,
                        'Stok '.$produk->nama_produk.' tidak mencukupi.'
                    );

                    $nama = $produk->nama_produk;
                    $idProduk = $produk->id_produk;
                    $idJasa = null;
                    $harga = (int) round((float) $produk->harga);

                    DB::table('produk')
                        ->where('id_produk', $produk->id_produk)
                        ->decrement('stok', $item->jumlah);

                    $adaProduk = true;
                } elseif ($item->jenis_item === 'jasa') {
                    $jasa = DB::table('jasa')
                        ->where('id_jasa', $item->id_jasa)
                        ->lockForUpdate()
                        ->first();

                    abort_unless(
                        $jasa !== null && $jasa->status === 'aktif',
                        422,
                        'Ada jasa yang sudah tidak tersedia.'
                    );

                    $nama = $jasa->nama_jasa;
                    $idProduk = null;
                    $idJasa = $jasa->id_jasa;
                    $harga = (int) round((float) $jasa->harga);
                } else {
                    abort(422, 'Jenis item tidak valid.');
                }

                abort_if($harga <= 0, 422, 'Harga item tidak valid.');

                $jumlah = (int) $item->jumlah;
                $subtotal = $harga * $jumlah;
                $total += $subtotal;

                $detailPesanan[] = [
                    'id_produk' => $idProduk,
                    'id_jasa' => $idJasa,
                    'jenis_item' => $item->jenis_item,
                    'nama_item' => $nama,
                    'jumlah' => $jumlah,
                    'harga' => $harga,
                    'subtotal' => $subtotal,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];

                $itemMidtrans[] = [
                    'id' => (string) ($idProduk ?? $idJasa),
                    'price' => $harga,
                    'quantity' => $jumlah,
                    'name' => Str::limit($nama, 50, ''),
                ];
            }

            abort_if($total <= 0, 422, 'Total pesanan tidak valid.');

            $kodePesanan = 'CIP-'.now()->format('YmdHis')
                .'-'.strtoupper(Str::random(5));

            $idPesanan = DB::table('pesanan')->insertGetId([
                'id_pengguna' => auth()->id(),
                'kode_pesanan' => $kodePesanan,
                'tanggal_pesanan' => now(),
                'total_harga' => $total,
                'alamat_penerima' => $data['alamat_penerima'],
                'nomor_telepon' => $data['nomor_telepon'],
                'catatan' => $data['catatan'] ?? null,
                'status_pesanan' => 'menunggu_pembayaran',
                'status_stok' => $adaProduk ? 'dikurangi' : 'tidak_ada',
                'created_at' => now(),
                'updated_at' => now(),
            ], 'id_pesanan');

            foreach ($detailPesanan as &$detail) {
                $detail['id_pesanan'] = $idPesanan;
            }
            unset($detail);

            DB::table('detail_pesanan')->insert($detailPesanan);

            $idPembayaran = DB::table('pembayaran')->insertGetId([
                'id_pesanan' => $idPesanan,
                'kode_transaksi' => $kodePesanan,
                'metode_pembayaran' => 'Midtrans',
                'jumlah_pembayaran' => $total,
                'status_pembayaran' => 'menunggu',
                'created_at' => now(),
                'updated_at' => now(),
            ], 'id_pembayaran');

            DB::table('riwayat_status_pesanan')->insert([
                'id_pesanan' => $idPesanan,
                'id_pengguna' => auth()->id(),
                'status_sebelumnya' => null,
                'status_baru' => 'menunggu_pembayaran',
                'keterangan' => 'Pesanan dibuat dan menunggu pembayaran.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'id_pesanan' => $idPesanan,
                'id_pembayaran' => $idPembayaran,
                'id_keranjang' => $keranjang->id_keranjang,
                'kode_pesanan' => $kodePesanan,
                'total' => $total,
                'items' => $itemMidtrans,
            ];
        });

        try {
            $user = auth()->user();
            $namaPelanggan = $user->name;

            $parameter = [
                'transaction_details' => [
                    'order_id' => $hasil['kode_pesanan'],
                    'gross_amount' => $hasil['total'],
                ],
                'page_expiry' => [
                    'unit' => 'hour',
                    'duration' => 24,
                ],
                'expiry' => [
                    'start_time' => now()->format('Y-m-d H:i:s O'),
                    'unit' => 'minute',
                    'duration' => 1445,
                ],
                'item_details' => $hasil['items'],
                'customer_details' => [
                    'first_name' => $namaPelanggan,
                    'email' => $user->email,
                    'phone' => $data['nomor_telepon'],
                    'shipping_address' => [
                        'first_name' => $namaPelanggan,
                        'phone' => $data['nomor_telepon'],
                        'address' => $data['alamat_penerima'],
                    ],
                ],
                'callbacks' => [
                    'finish' => route('beranda'),
                ],
            ];

            $snapToken = $midtrans->buatSnapToken($parameter);

            $domainMidtrans = config('midtrans.is_production')
                ? 'https://app.midtrans.com'
                : 'https://app.sandbox.midtrans.com';

            $snapRedirectUrl = $domainMidtrans
                .'/snap/v2/vtweb/'
                .$snapToken;

            // Simpan token dengan urutan penguncian yang sama seperti webhook.
            DB::transaction(function () use (
                $hasil,
                $snapToken,
                $snapRedirectUrl
            ) {
                $pembayaran = DB::table('pembayaran')
                    ->where('id_pembayaran', $hasil['id_pembayaran'])
                    ->lockForUpdate()
                    ->first();

                abort_unless(
                    $pembayaran !== null,
                    404,
                    'Data pembayaran tidak ditemukan.'
                );

                $pesanan = DB::table('pesanan')
                    ->where('id_pesanan', $hasil['id_pesanan'])
                    ->lockForUpdate()
                    ->first();

                abort_unless(
                    $pesanan !== null,
                    404,
                    'Data pesanan tidak ditemukan.'
                );

                DB::table('pembayaran')
                    ->where('id_pembayaran', $hasil['id_pembayaran'])
                    ->update([
                        'snap_token' => $snapToken,
                        'snap_redirect_url' => $snapRedirectUrl,
                        'updated_at' => now(),
                    ]);

                $keranjang = DB::table('keranjang')
                    ->where('id_keranjang', $hasil['id_keranjang'])
                    ->lockForUpdate()
                    ->first();

                if (! $keranjang) {
                    return;
                }

                $statusPembayaran = $pembayaran->status_pembayaran;

                // Pembayaran menunggu atau berhasil: keranjang boleh dikosongkan.
                if (in_array($statusPembayaran, ['menunggu', 'berhasil'], true)) {
                    DB::table('detail_keranjang')
                        ->where('id_keranjang', $keranjang->id_keranjang)
                        ->delete();
                }

                // Buka kembali keranjang hanya untuk status yang sudah dikenali.
                if (in_array(
                    $statusPembayaran,
                    ['menunggu', 'berhasil', 'gagal', 'kedaluwarsa'],
                    true
                )) {
                    DB::table('keranjang')
                        ->where('id_keranjang', $keranjang->id_keranjang)
                        ->update([
                            'checkout_diproses' => false,
                            'updated_at' => now(),
                        ]);
                }
            });

            return Inertia::location($snapRedirectUrl);
        } catch (Throwable $e) {
            Log::error('Checkout Midtrans gagal', [
                'user_id' => auth()->id(),
                'kode_pesanan' => $hasil['kode_pesanan'],
                'error' => $e->getMessage(),
            ]);

            $statusMidtrans = null;
            $amanDibatalkan = false;

            try {
                $statusMidtrans = $midtrans->cekStatusTransaksi(
                    $hasil['kode_pesanan']
                );

                $status = $statusMidtrans['transaction_status'] ?? null;

                if ($status === 'pending') {
                    $statusMidtrans = $midtrans->batalkanTransaksi(
                        $hasil['kode_pesanan']
                    );

                    $status = $statusMidtrans['transaction_status'] ?? null;
                }

                $amanDibatalkan = in_array(
                    $status,
                    ['cancel', 'expire', 'deny', 'failure'],
                    true
                );

                if (
                    $status === 'settlement'
                    || (
                        $status === 'capture'
                        && ($statusMidtrans['fraud_status'] ?? null) === 'accept'
                    )
                ) {
                    Log::critical(
                        'Transaksi Midtrans berhasil saat checkout mengalami kegagalan.',
                        [
                            'kode_pesanan' => $hasil['kode_pesanan'],
                            'status_midtrans' => $status,
                        ]
                    );
                }
            } catch (Throwable $errorMidtrans) {
                Log::error(
                    'Gagal memastikan status transaksi Midtrans setelah checkout gagal.',
                    [
                        'kode_pesanan' => $hasil['kode_pesanan'],
                        'error' => $errorMidtrans->getMessage(),
                    ]
                );
            }

            if ($amanDibatalkan) {
                $this->batalkanPesananDanKembalikanStok(
                    $hasil['id_pesanan'],
                    $hasil['id_keranjang'],
                    'Checkout gagal dan transaksi Midtrans tidak berhasil.'
                );
            } else {
                Log::warning(
                    'Pesanan perlu pemeriksaan karena status Midtrans belum aman untuk dibatalkan.',
                    [
                        'kode_pesanan' => $hasil['kode_pesanan'],
                        'status_midtrans' => $statusMidtrans['transaction_status'] ?? 'tidak diketahui',
                    ]
                );
            }

            return back()->with(
                'error',
                $amanDibatalkan
                    ? 'Pembayaran belum dapat dibuat. Pesanan dibatalkan dan stok dikembalikan. Silakan coba kembali.'
                    : 'Checkout mengalami kendala. Jangan melakukan pembayaran ulang sebelum status pesanan diperiksa.'
            );
        }
    }

    /**
     * Membatalkan pesanan dan mengembalikan stok satu kali.
     * Pengunci keranjang hanya dilepas jika pembayaran dipastikan gagal.
     */
    private function batalkanPesananDanKembalikanStok(
        int $idPesanan,
        int $idKeranjang,
        string $keterangan
    ): void {
        DB::transaction(function () use (
            $idPesanan,
            $idKeranjang,
            $keterangan
        ) {
            // Urutan penguncian: pembayaran, pesanan, lalu keranjang.
            $pembayaran = DB::table('pembayaran')
                ->where('id_pesanan', $idPesanan)
                ->lockForUpdate()
                ->first();

            $pesanan = DB::table('pesanan')
                ->where('id_pesanan', $idPesanan)
                ->lockForUpdate()
                ->first();

            if (! $pesanan) {
                return;
            }

            // Jangan membatalkan pesanan yang pembayarannya berhasil.
            if ($pembayaran?->status_pembayaran === 'berhasil') {
                return;
            }

            if ($pesanan->status_pesanan === 'menunggu_pembayaran') {
                if ($pesanan->status_stok === 'dikurangi') {
                    $detailProduk = DB::table('detail_pesanan')
                        ->where('id_pesanan', $idPesanan)
                        ->whereNotNull('id_produk')
                        ->get();

                    foreach ($detailProduk as $detail) {
                        DB::table('produk')
                            ->where('id_produk', $detail->id_produk)
                            ->increment('stok', $detail->jumlah);
                    }

                    DB::table('pesanan')
                        ->where('id_pesanan', $idPesanan)
                        ->update([
                            'status_stok' => 'dikembalikan',
                            'updated_at' => now(),
                        ]);
                }

                DB::table('pesanan')
                    ->where('id_pesanan', $idPesanan)
                    ->update([
                        'status_pesanan' => 'dibatalkan',
                        'updated_at' => now(),
                    ]);

                DB::table('pembayaran')
                    ->where('id_pesanan', $idPesanan)
                    ->where('status_pembayaran', 'menunggu')
                    ->update([
                        'status_pembayaran' => 'gagal',
                        'updated_at' => now(),
                    ]);

                DB::table('riwayat_status_pesanan')->insert([
                    'id_pesanan' => $idPesanan,
                    'id_pengguna' => null,
                    'status_sebelumnya' => 'menunggu_pembayaran',
                    'status_baru' => 'dibatalkan',
                    'keterangan' => $keterangan,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            // Pastikan keranjang hanya dibuka jika pembayaran tidak berhasil.
            $statusPembayaranTerbaru = DB::table('pembayaran')
                ->where('id_pesanan', $idPesanan)
                ->value('status_pembayaran');

            if (
                in_array(
                    $statusPembayaranTerbaru,
                    ['gagal', 'kedaluwarsa'],
                    true
                )
            ) {
                DB::table('keranjang')
                    ->where('id_keranjang', $idKeranjang)
                    ->update([
                        'checkout_diproses' => false,
                        'updated_at' => now(),
                    ]);
            }
        });
    }
}
