<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class KatalogController extends Controller
{
    // KATALOG PRODUK
    public function indexProduk(Request $request): Response
    {
        $search = $request->input('search');
        $kategori = $request->input('kategori');

        $query = DB::table('produk')
            ->leftJoin(
                'kategori_produk',
                'produk.id_kategori',
                '=',
                'kategori_produk.id_kategori'
            )
            ->where('produk.status', 'aktif')
            ->select(
                'produk.id_produk',
                'produk.id_kategori',
                'produk.nama_produk',
                'produk.kode_produk',
                'produk.deskripsi',
                'produk.harga',
                'produk.stok',
                'produk.gambar',
                'kategori_produk.nama_kategori'
            );

        if ($search) {
            $query->where('produk.nama_produk', 'like', '%'.$search.'%');
        }

        if ($kategori) {
            $query->where('produk.id_kategori', $kategori);
        }

        $produk = $query
            ->orderBy('produk.nama_produk')
            ->paginate(12)
            ->withQueryString()
            ->through(function ($item) {
                $item->gambar_url = $item->gambar
                    ? asset('storage/'.$item->gambar)
                    : null;

                return $item;
            });

        $kategoriProduk = DB::table('kategori_produk')
            ->orderBy('nama_kategori')
            ->get(['id_kategori', 'nama_kategori']);

        return Inertia::render('customer/produk/index', [
            'produk' => $produk,
            'kategoriProduk' => $kategoriProduk,
            'filters' => [
                'search' => $search ?? '',
                'kategori' => $kategori ?? '',
            ],
        ]);
    }

    // DETAIL PRODUK
    public function showProduk(int $id): Response
    {
        $produk = DB::table('produk')
            ->leftJoin(
                'kategori_produk',
                'produk.id_kategori',
                '=',
                'kategori_produk.id_kategori'
            )
            ->where('produk.id_produk', $id)
            ->where('produk.status', 'aktif')
            ->select(
                'produk.id_produk',
                'produk.nama_produk',
                'produk.kode_produk',
                'produk.deskripsi',
                'produk.harga',
                'produk.stok',
                'produk.gambar',
                'kategori_produk.nama_kategori'
            )
            ->first();

        abort_if(! $produk, 404);

        $produk->gambar_url = $produk->gambar
            ? asset('storage/'.$produk->gambar)
            : null;

        return Inertia::render('customer/produk/show', [
            'produk' => $produk,
        ]);
    }

    // KATALOG JASA
    public function indexJasa(Request $request): Response
    {
        $search = $request->input('search');

        $query = DB::table('jasa')
            ->where('status', 'aktif')
            ->select(
                'id_jasa',
                'nama_jasa',
                'deskripsi',
                'harga',
                'satuan',
                'gambar'
            );

        if ($search) {
            $query->where('nama_jasa', 'like', '%'.$search.'%');
        }

        $jasa = $query
            ->orderBy('nama_jasa')
            ->paginate(12)
            ->withQueryString()
            ->through(function ($item) {
                $item->gambar_url = $item->gambar
                    ? asset('storage/'.$item->gambar)
                    : null;

                return $item;
            });

        return Inertia::render('customer/jasa/index', [
            'jasa' => $jasa,
            'filters' => [
                'search' => $search ?? '',
            ],
        ]);
    }

    // DETAIL JASA
    public function showJasa(int $id): Response
    {
        $jasa = DB::table('jasa')
            ->where('id_jasa', $id)
            ->where('status', 'aktif')
            ->select(
                'id_jasa',
                'nama_jasa',
                'deskripsi',
                'harga',
                'satuan',
                'gambar'
            )
            ->first();

        abort_if(! $jasa, 404);

        $jasa->gambar_url = $jasa->gambar
            ? asset('storage/'.$jasa->gambar)
            : null;

        return Inertia::render('customer/jasa/show', [
            'jasa' => $jasa,
        ]);
    }
}
