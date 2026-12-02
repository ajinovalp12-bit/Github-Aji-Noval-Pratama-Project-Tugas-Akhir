<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\KategoriProdukController;
use App\Http\Controllers\Admin\ProdukController;
use App\Http\Controllers\Admin\JasaController;
use App\Http\Controllers\Admin\PesananController;
use App\Http\Controllers\Admin\PembayaranController;
use App\Http\Controllers\Admin\PelangganController;
use App\Http\Controllers\Admin\LaporanController;
use App\Http\Controllers\Admin\PengaturanController;
use App\Http\Controllers\Customer\BerandaController;
use App\Http\Controllers\Customer\KatalogController;
use App\Http\Controllers\Customer\CartController;
use App\Http\Controllers\Customer\CheckoutController;
use App\Http\Controllers\MidtransNotificationController;
use App\Http\Controllers\Customer\ProfilController;
use App\Http\Controllers\Customer\PesananController as CustomerPesananController;



// Dashboard bawaan untuk pengguna yang sudah login
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});


// Halaman Admin
Route::middleware(['auth', 'admin'])
    ->prefix('admin')
    ->group(function () {

        // Dashboard Admin
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('admin.dashboard');

        // Kategori Produk
        Route::get('/kategori', [KategoriProdukController::class, 'index'])
            ->name('admin.kategori.index');
        Route::post('/kategori', [KategoriProdukController::class, 'store'])
            ->name('admin.kategori.store');
        Route::put('/kategori/{id}', [KategoriProdukController::class, 'update'])
            ->name('admin.kategori.update');
        Route::delete('/kategori/{id}', [KategoriProdukController::class, 'destroy'])
            ->name('admin.kategori.destroy');

        // Produk
        Route::get('/produk', [ProdukController::class, 'index'])
            ->name('admin.produk.index');
        Route::post('/produk', [ProdukController::class, 'store'])
            ->name('admin.produk.store');
        Route::put('/produk/{id}', [ProdukController::class, 'update'])
            ->name('admin.produk.update');
        Route::delete('/produk/{id}', [ProdukController::class, 'destroy'])
            ->name('admin.produk.destroy');

        // Jasa
        Route::get('/jasa', [JasaController::class, 'index'])
            ->name('admin.jasa.index');
        Route::post('/jasa', [JasaController::class, 'store'])
            ->name('admin.jasa.store');
        Route::put('/jasa/{id}', [JasaController::class, 'update'])
            ->name('admin.jasa.update');
        Route::delete('/jasa/{id}', [JasaController::class, 'destroy'])
            ->name('admin.jasa.destroy');

        // Pesanan
        Route::get('/pesanan', [PesananController::class, 'index'])
            ->name('admin.pesanan.index');
        Route::get('/pesanan/{id}', [PesananController::class, 'show'])
            ->name('admin.pesanan.show');
        Route::put('/pesanan/{id}/status', [PesananController::class, 'updateStatus'])
         ->name('admin.pesanan.updateStatus');
        Route::delete('/pesanan/{id}', [PesananController::class, 'destroy'])
            ->name('admin.pesanan.destroy');

        // Pembayaran
        Route::get('/pembayaran', [PembayaranController::class, 'index'])
            ->name('admin.pembayaran.index');
        Route::get('/pembayaran/{id}', [PembayaranController::class, 'show'])
            ->name('admin.pembayaran.show');

        // Pelanggan
        Route::get('/pelanggan', [PelangganController::class, 'index'])
            ->name('admin.pelanggan.index');
        Route::get('/pelanggan/{id}', [PelangganController::class, 'show'])
            ->name('admin.pelanggan.show');

        // Laporan
        Route::get('/laporan', [LaporanController::class, 'index'])
            ->name('admin.laporan.index');

        Route::get('/pengaturan', [PengaturanController::class, 'index'])
            ->name('admin.pengaturan.index');
        Route::put('/pengaturan/profil', [PengaturanController::class, 'updateProfile'])
            ->name('admin.pengaturan.profil');
        Route::put('/pengaturan/password', [PengaturanController::class, 'updatePassword'])
            ->name('admin.pengaturan.password');
        Route::put('/pengaturan/perusahaan', [PengaturanController::class, 'updatePerusahaan'])
            ->name('admin.pengaturan.perusahaan');
    });

        // customer
        Route::get('/', [BerandaController::class, 'index'])
            ->name('beranda');
            // Tentang Kami
Route::get('/tentang', [BerandaController::class, 'tentang'])
    ->name('customer.tentang');
        
        // Katalog Customer
        Route::get('/produk', [KatalogController::class, 'indexProduk'])
            ->name('customer.produk.index');
        Route::get('/produk/{id}', [KatalogController::class, 'showProduk'])
            ->name('customer.produk.show');
        Route::get('/jasa', [KatalogController::class, 'indexJasa'])
            ->name('customer.jasa.index');
        Route::get('/jasa/{id}', [KatalogController::class, 'showJasa'])
            ->name('customer.jasa.show');

        // Keranjang Belanja Pelanggan
        Route::middleware(['auth'])->prefix('keranjang')->name('customer.keranjang.')->group(function () {
        Route::get('/', [CartController::class, 'index'])->name('index');
        Route::post('/produk/{id}', [CartController::class, 'tambahProduk'])->name('produk.tambah');
        Route::post('/jasa/{id}', [CartController::class, 'tambahJasa'])->name('jasa.tambah');
        Route::patch('/item/{id}', [CartController::class, 'update'])->name('update');
        Route::delete('/item/{id}', [CartController::class, 'destroy'])->name('destroy');

        Route::get('/checkout', [CheckoutController::class, 'index'])
            ->name('checkout');
        Route::post('/checkout', [CheckoutController::class, 'store'])
            ->name('checkout.store');

});
Route::middleware(['auth'])
    ->prefix('profil')
    ->name('customer.profil.')
    ->group(function () {
        Route::get('/', [ProfilController::class, 'index'])->name('index');
        Route::put('/', [ProfilController::class, 'update'])->name('update');
    });

    // Riwayat Pesanan Pelanggan
Route::middleware(['auth'])
    ->prefix('riwayat-pesanan')
    ->name('customer.pesanan.')
    ->group(function () {
        Route::get('/', [CustomerPesananController::class, 'index'])
            ->name('index');

        Route::get('/{id}', [CustomerPesananController::class, 'show'])
            ->whereNumber('id')
            ->name('show');
        
        Route::post('/{id}/batalkan', [CustomerPesananController::class, 'batalkan'])
    ->whereNumber('id')
    ->name('batalkan');
    });
    // Invoice Pesanan Pelanggan
Route::middleware(['auth'])->get(
    '/riwayat-pesanan/{id}/invoice',
    [CustomerPesananController::class, 'invoice']
)->name('customer.pesanan.invoice');
    
// Notifikasi pembayaran Midtrans
Route::post('/midtrans/notifikasi', [MidtransNotificationController::class, 'handle'])
    ->name('midtrans.notifikasi');
    
require __DIR__.'/settings.php';

