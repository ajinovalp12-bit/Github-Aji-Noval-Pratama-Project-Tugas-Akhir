<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PelangganController extends Controller
{
    public function index(Request $request): Response
    {
        $query = DB::table('users')
            ->where('role', 'pelanggan')
            ->select(
                'id',
                'name',
                'email',
                'created_at'
            );

        if ($request->filled('search')) {
            $search = $request->input('search');

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $pelanggan = $query
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/pelanggan/index', [
            'pelanggan' => $pelanggan,
            'filters' => [
                'search' => $request->input('search', ''),
            ],
        ]);
    }

    public function show(int $id): Response|RedirectResponse
    {
        $pelanggan = DB::table('users')
            ->where('id', $id)
            ->where('role', 'pelanggan')
            ->select('id', 'name', 'email', 'created_at')
            ->first();

        if (! $pelanggan) {
            return redirect()->route('admin.pelanggan.index')
                ->with('error', 'Data pelanggan tidak ditemukan.');
        }

        $pesanan = DB::table('pesanan')
            ->where('id_pengguna', $id)
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('admin/pelanggan/show', [
            'pelanggan' => $pelanggan,
            'pesanan' => $pesanan,
        ]);
    }
}
