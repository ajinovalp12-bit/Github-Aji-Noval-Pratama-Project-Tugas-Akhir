<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Midtrans\Config;
use Midtrans\Snap;
use Midtrans\Transaction;

class MidtransService
{
    private string $serverKey;

    public function __construct()
    {
        $this->serverKey = config('midtrans.server_key');

        Config::$serverKey = $this->serverKey;
        Config::$isProduction = config('midtrans.is_production');
        Config::$isSanitized = config('midtrans.is_sanitized');
        Config::$is3ds = config('midtrans.is_3ds');
    }

    /**
     * Membuat Snap Token untuk pembayaran.
     *
     * @param  array<string, mixed>  $parameter
     */
    public function buatSnapToken(array $parameter): string
    {
        return Snap::getSnapToken($parameter);
    }

    /**
     * Memeriksa status transaksi langsung ke Midtrans.
     *
     * @return array<string, mixed>
     */
    public function cekStatusTransaksi(string $orderId): array
    {
        $status = Transaction::status($orderId);

        return (array) $status;
    }

    /**
     * Membatalkan transaksi Core API yang masih pending.
     *
     * @return array<string, mixed>
     */
    public function batalkanTransaksi(string $orderId): array
    {
        $statusAwal = $this->cekStatusTransaksi($orderId);

        if (($statusAwal['transaction_status'] ?? null) !== 'pending') {
            return $statusAwal;
        }

        Transaction::cancel($orderId);

        return $this->cekStatusTransaksi($orderId);
    }

    /**
     * Membatalkan Snap Session menggunakan Snap Token.
     *
     * @return array{berhasil: bool, http_status: int, respons: mixed}
     */
    public function batalkanSnapSession(string $snapToken): array
    {
        $baseUrl = config('midtrans.is_production')
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';

        $response = Http::withBasicAuth($this->serverKey, '')
            ->acceptJson()
            ->post(
                $baseUrl.'/snap/v1/transactions/'.
                urlencode($snapToken).'/cancel'
            );

        return [
            'berhasil' => $response->successful(),
            'http_status' => $response->status(),
            'respons' => $response->json() ?? $response->body(),
        ];
    }
}
