<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Response;
use stdClass;

class CartController extends Controller
{
    private function pastikanPelanggan(): void
    {
        abort_unless(
            auth()->check() && auth()->user()->role === 'pelanggan',
            403,
            'Halaman ini hanya dapat diakses pelanggan.'
        );
    }

    /**
     * Ambil atau buat keranjang sekaligus menguncinya.
     * Harus dipanggil di dalam DB::transaction().
     */
    private function ambilAtauBuatKeranjangTerkunci(): stdClass
    {
        $waktu = now();

        DB::table('keranjang')->insertOrIgnore([
            'id_pengguna' => auth()->id(),
            'checkout_diproses' => false,
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ]);

        $keranjang = DB::table('keranjang')
            ->where('id_pengguna', auth()->id())
            ->lockForUpdate()
            ->first();

        abort_unless(
            $keranjang !== null,
            500,
            'Gagal mengakses keranjang.'
        );

        return $keranjang;
    }

    private function pastikanKeranjangBisaDiubah(stdClass $keranjang): void
    {
        abort_if(
            (bool) $keranjang->checkout_diproses,
            409,
            'Keranjang sedang diproses untuk checkout. Silakan selesaikan proses pembayaran terlebih dahulu.'
        );
    }

    private function keranjangPelanggan(): ?stdClass
    {
        return DB::table('keranjang')
            ->where('id_pengguna', auth()->id())
            ->first();
    }

    public function index(): Response
    {
        $this->pastikanPelanggan();

        $keranjang = $this->keranjangPelanggan();

        $items = collect();

        if ($keranjang) {
            $items = DB::table('detail_keranjang as dk')
                ->leftJoin('produk as p', 'dk.id_produk', '=', 'p.id_produk')
                ->leftJoin('jasa as j', 'dk.id_jasa', '=', 'j.id_jasa')
                ->where('dk.id_keranjang', $keranjang->id_keranjang)
                ->select(
                    'dk.id_detail_keranjang',
                    'dk.jenis_item',
                    'dk.jumlah',
                    'dk.harga',
                    'dk.id_produk',
                    'dk.id_jasa',
                    'p.nama_produk',
                    'p.gambar as gambar_produk',
                    'p.status as status_produk',
                    'p.stok',
                    'j.nama_jasa',
                    'j.gambar as gambar_jasa',
                    'j.status as status_jasa',
                    'j.satuan'
                )
                ->orderByDesc('dk.created_at')
                ->get()
                ->map(function ($item) {
                    $item->nama_item = $item->jenis_item === 'produk'
                        ? $item->nama_produk
                        : $item->nama_jasa;

                    $gambar = $item->jenis_item === 'produk'
                        ? $item->gambar_produk
                        : $item->gambar_jasa;

                    $item->gambar_url = $gambar
                        ? asset('storage/'.$gambar)
                        : null;

                    $item->subtotal = $item->harga * $item->jumlah;

                    $item->tersedia = $item->jenis_item === 'produk'
                        ? (
                            $item->status_produk === 'aktif'
                            && $item->stok >= $item->jumlah
                        )
                        : ($item->status_jasa === 'aktif');

                    return $item;
                });
        }

        return inertia('customer/keranjang/index', [
            'items' => $items,
            'total' => $items->sum('subtotal'),
            'checkout_diproses' => (bool) ($keranjang->checkout_diproses ?? false),
        ]);
    }

    public function tambahProduk(Request $request, int $id): RedirectResponse
    {
        $this->pastikanPelanggan();

        $data = $request->validate([
            'jumlah' => ['required', 'integer', 'min:1'],
        ]);

        DB::transaction(function () use ($id, $data) {
            $keranjang = $this->ambilAtauBuatKeranjangTerkunci();

            $this->pastikanKeranjangBisaDiubah($keranjang);

            $produk = DB::table('produk')
                ->where('id_produk', $id)
                ->lockForUpdate()
                ->first();

            abort_unless(
                $produk !== null && $produk->status === 'aktif',
                404,
                'Produk tidak ditemukan atau tidak tersedia.'
            );

            $item = DB::table('detail_keranjang')
                ->where('id_keranjang', $keranjang->id_keranjang)
                ->where('id_produk', $produk->id_produk)
                ->where('jenis_item', 'produk')
                ->lockForUpdate()
                ->first();

            $jumlahBaru = ($item->jumlah ?? 0) + $data['jumlah'];

            abort_if(
                $jumlahBaru > $produk->stok,
                422,
                'Jumlah melebihi stok produk yang tersedia.'
            );

            if ($item) {
                DB::table('detail_keranjang')
                    ->where('id_detail_keranjang', $item->id_detail_keranjang)
                    ->update([
                        'jumlah' => $jumlahBaru,
                        'harga' => $produk->harga,
                        'updated_at' => now(),
                    ]);
            } else {
                DB::table('detail_keranjang')->insert([
                    'id_keranjang' => $keranjang->id_keranjang,
                    'id_produk' => $produk->id_produk,
                    'id_jasa' => null,
                    'jenis_item' => 'produk',
                    'jumlah' => $data['jumlah'],
                    'harga' => $produk->harga,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });

        return redirect()->route('customer.keranjang.index')
            ->with('success', 'Produk berhasil ditambahkan ke keranjang.');
    }

    public function tambahJasa(Request $request, int $id): RedirectResponse
    {
        $this->pastikanPelanggan();

        $data = $request->validate([
            'jumlah' => ['required', 'integer', 'min:1'],
        ]);

        DB::transaction(function () use ($id, $data) {
            $keranjang = $this->ambilAtauBuatKeranjangTerkunci();

            $this->pastikanKeranjangBisaDiubah($keranjang);

            $jasa = DB::table('jasa')
                ->where('id_jasa', $id)
                ->lockForUpdate()
                ->first();

            abort_unless(
                $jasa !== null && $jasa->status === 'aktif',
                404,
                'Jasa tidak ditemukan atau tidak tersedia.'
            );

            $item = DB::table('detail_keranjang')
                ->where('id_keranjang', $keranjang->id_keranjang)
                ->where('id_jasa', $jasa->id_jasa)
                ->where('jenis_item', 'jasa')
                ->lockForUpdate()
                ->first();

            if ($item) {
                DB::table('detail_keranjang')
                    ->where('id_detail_keranjang', $item->id_detail_keranjang)
                    ->update([
                        'jumlah' => $item->jumlah + $data['jumlah'],
                        'harga' => $jasa->harga,
                        'updated_at' => now(),
                    ]);
            } else {
                DB::table('detail_keranjang')->insert([
                    'id_keranjang' => $keranjang->id_keranjang,
                    'id_produk' => null,
                    'id_jasa' => $jasa->id_jasa,
                    'jenis_item' => 'jasa',
                    'jumlah' => $data['jumlah'],
                    'harga' => $jasa->harga,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });

        return redirect()->route('customer.keranjang.index')
            ->with('success', 'Jasa berhasil ditambahkan ke keranjang.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $this->pastikanPelanggan();

        $data = $request->validate([
            'jumlah' => ['required', 'integer', 'min:1'],
        ]);

        DB::transaction(function () use ($id, $data) {
            $keranjang = DB::table('keranjang')
                ->where('id_pengguna', auth()->id())
                ->lockForUpdate()
                ->first();

            abort_unless(
                $keranjang !== null,
                404,
                'Keranjang tidak ditemukan.'
            );

            $this->pastikanKeranjangBisaDiubah($keranjang);

            $item = DB::table('detail_keranjang')
                ->where('id_detail_keranjang', $id)
                ->where('id_keranjang', $keranjang->id_keranjang)
                ->lockForUpdate()
                ->first();

            abort_unless(
                $item !== null,
                404,
                'Item keranjang tidak ditemukan.'
            );

            if ($item->jenis_item === 'produk') {
                $produk = DB::table('produk')
                    ->where('id_produk', $item->id_produk)
                    ->lockForUpdate()
                    ->first();

                abort_unless(
                    $produk !== null && $produk->status === 'aktif',
                    422,
                    'Produk sudah tidak tersedia.'
                );

                if ($data['jumlah'] > $produk->stok) {
                    throw ValidationException::withMessages([
                        'jumlah' => 'Jumlah melebihi stok produk yang tersedia.',
                    ]);
                }

                $harga = $produk->harga;
            } else {
                $jasa = DB::table('jasa')
                    ->where('id_jasa', $item->id_jasa)
                    ->lockForUpdate()
                    ->first();

                abort_unless(
                    $jasa !== null && $jasa->status === 'aktif',
                    422,
                    'Jasa sudah tidak tersedia.'
                );

                $harga = $jasa->harga;
            }

            DB::table('detail_keranjang')
                ->where('id_detail_keranjang', $id)
                ->update([
                    'jumlah' => $data['jumlah'],
                    'harga' => $harga,
                    'updated_at' => now(),
                ]);
        });

        return back()->with('success', 'Jumlah item berhasil diperbarui.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $this->pastikanPelanggan();

        DB::transaction(function () use ($id) {
            $keranjang = DB::table('keranjang')
                ->where('id_pengguna', auth()->id())
                ->lockForUpdate()
                ->first();

            abort_unless(
                $keranjang !== null,
                404,
                'Keranjang tidak ditemukan.'
            );

            $this->pastikanKeranjangBisaDiubah($keranjang);

            DB::table('detail_keranjang')
                ->where('id_detail_keranjang', $id)
                ->where('id_keranjang', $keranjang->id_keranjang)
                ->delete();
        });

        return back()->with('success', 'Item berhasil dihapus dari keranjang.');
    }
}
