import { Head, Link, useForm } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer_layout';
import {
    ArrowLeft,
    MapPin,
    Phone,
    ShoppingBag,
    CreditCard,
    LoaderCircle,
    ShieldCheck,
    Package,
    Wrench,
    UserRound,
    Mail,
    ClipboardList,
    AlertCircle,
} from 'lucide-react';

interface CheckoutItem {
    id_detail_keranjang: number;
    jenis_item: 'produk' | 'jasa';
    jumlah: number;
    harga: number | string;
    nama_item: string;
    subtotal: number | string;
    tersedia: boolean;
}

interface Pelanggan {
    nama: string;
    email: string;
    nomor_telepon: string | null;
}

interface Props {
    items: CheckoutItem[];
    total: number;
    pelanggan: Pelanggan;
}

const formatRupiah = (angka: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(angka));

export default function CheckoutIndex({ items, total, pelanggan }: Props) {
    const form = useForm({
        alamat_penerima: '',
        nomor_telepon: pelanggan.nomor_telepon ?? '',
        catatan: '',
    });

    const adaItemTidakTersedia = items.some((item) => !item.tersedia);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        form.post('/keranjang/checkout', {
            preserveScroll: true,
        });
    };

    const totalItem = items.reduce((jumlah, item) => jumlah + item.jumlah, 0);

    return (
        <CustomerLayout>
            <Head title="Checkout" />

            <div className="min-h-screen bg-slate-50 pb-16">
                <div className="bg-slate-950">
                    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12">
                        <Link
                            href="/keranjang"
                            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
                        >
                            <ArrowLeft size={17} />
                            Kembali ke Keranjang
                        </Link>

                        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                            <div>
                                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300">
                                    <ShieldCheck size={15} />
                                    Checkout Aman
                                </div>

                                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                                    Selesaikan Pesanan
                                </h1>

                                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                                    Lengkapi informasi penerima dan periksa
                                    kembali pesanan sebelum melanjutkan ke
                                    pembayaran.
                                </p>
                            </div>

                            <div className="flex items-center gap-3 text-sm text-slate-300">
                                <div className="flex size-9 items-center justify-center rounded-full bg-red-600 font-bold text-white">
                                    1
                                </div>
                                <span className="font-semibold text-white">
                                    Checkout
                                </span>
                                <div className="h-px w-8 bg-slate-600" />
                                <div className="flex size-9 items-center justify-center rounded-full border border-slate-600 font-bold">
                                    2
                                </div>
                                <span>Pembayaran</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
                    <form onSubmit={submit}>
                        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-3">
                            <div className="space-y-6 lg:col-span-2">
                                {/* INFORMASI PELANGGAN */}
                                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                            <MapPin size={21} />
                                        </div>
                                        <div>
                                            <h2 className="font-bold text-slate-900">
                                                Informasi Penerima
                                            </h2>
                                            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                                                Pastikan informasi penerima
                                                sudah benar.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-5 p-5 sm:p-7">
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                                    <UserRound size={15} />
                                                    Nama Pelanggan
                                                </label>
                                                <input
                                                    type="text"
                                                    value={pelanggan.nama}
                                                    readOnly
                                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                                    <Mail size={15} />
                                                    Email
                                                </label>
                                                <input
                                                    type="email"
                                                    value={pelanggan.email}
                                                    readOnly
                                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                                <Phone size={15} />
                                                Nomor Telepon
                                                <span className="text-red-600">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="tel"
                                                value={form.data.nomor_telepon}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'nomor_telepon',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Contoh: 081234567890"
                                                aria-invalid={
                                                    !!form.errors.nomor_telepon
                                                }
                                                className={`w-full rounded-xl border px-4 py-3 text-sm transition outline-none placeholder:text-slate-400 focus:ring-4 ${
                                                    form.errors.nomor_telepon
                                                        ? 'border-red-400 focus:border-red-500 focus:ring-red-50'
                                                        : 'border-slate-200 focus:border-red-500 focus:ring-red-50'
                                                }`}
                                            />
                                            {form.errors.nomor_telepon && (
                                                <p className="mt-2 flex items-center gap-1.5 text-sm text-red-600">
                                                    <AlertCircle size={14} />
                                                    {form.errors.nomor_telepon}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                Alamat Lengkap
                                                <span className="ml-1 text-red-600">
                                                    *
                                                </span>
                                            </label>
                                            <textarea
                                                rows={4}
                                                value={
                                                    form.data.alamat_penerima
                                                }
                                                onChange={(e) =>
                                                    form.setData(
                                                        'alamat_penerima',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Masukkan nama jalan, nomor rumah, kelurahan, kecamatan, kota, dan kode pos..."
                                                aria-invalid={
                                                    !!form.errors
                                                        .alamat_penerima
                                                }
                                                className={`w-full resize-none rounded-xl border px-4 py-3 text-sm transition outline-none placeholder:text-slate-400 focus:ring-4 ${
                                                    form.errors.alamat_penerima
                                                        ? 'border-red-400 focus:border-red-500 focus:ring-red-50'
                                                        : 'border-slate-200 focus:border-red-500 focus:ring-red-50'
                                                }`}
                                            />
                                            {form.errors.alamat_penerima && (
                                                <p className="mt-2 flex items-center gap-1.5 text-sm text-red-600">
                                                    <AlertCircle size={14} />
                                                    {
                                                        form.errors
                                                            .alamat_penerima
                                                    }
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                                <ClipboardList size={15} />
                                                Catatan Pesanan
                                                <span className="font-normal text-slate-400">
                                                    (Opsional)
                                                </span>
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={form.data.catatan}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'catatan',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Contoh: Mohon hubungi saya sebelum pengiriman."
                                                aria-invalid={
                                                    !!form.errors.catatan
                                                }
                                                className={`w-full resize-none rounded-xl border px-4 py-3 text-sm transition outline-none placeholder:text-slate-400 focus:ring-4 ${
                                                    form.errors.catatan
                                                        ? 'border-red-400 focus:border-red-500 focus:ring-red-50'
                                                        : 'border-slate-200 focus:border-red-500 focus:ring-red-50'
                                                }`}
                                            />
                                            {form.errors.catatan && (
                                                <p className="mt-2 text-sm text-red-600">
                                                    {form.errors.catatan}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </section>

                                {/* DAFTAR PESANAN */}
                                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                                <ShoppingBag size={21} />
                                            </div>
                                            <div>
                                                <h2 className="font-bold text-slate-900">
                                                    Rincian Pesanan
                                                </h2>
                                                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                                                    {items.length} jenis item
                                                    dalam pesanan
                                                </p>
                                            </div>
                                        </div>

                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                            {totalItem} item
                                        </span>
                                    </div>

                                    <div className="divide-y divide-slate-100 px-5 sm:px-7">
                                        {items.map((item) => (
                                            <div
                                                key={item.id_detail_keranjang}
                                                className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                                            >
                                                <div className="flex min-w-0 items-start gap-3">
                                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                                                        {item.jenis_item ===
                                                        'produk' ? (
                                                            <Package
                                                                size={22}
                                                            />
                                                        ) : (
                                                            <Wrench size={22} />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <h3 className="font-semibold break-words text-slate-900">
                                                            {item.nama_item}
                                                        </h3>
                                                        <p className="mt-1 text-sm text-slate-500">
                                                            {item.jenis_item ===
                                                            'produk'
                                                                ? 'Produk'
                                                                : 'Layanan Jasa'}{' '}
                                                            · {item.jumlah} item
                                                        </p>

                                                        {!item.tersedia && (
                                                            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600">
                                                                <AlertCircle
                                                                    size={13}
                                                                />
                                                                Stok tidak
                                                                tersedia atau
                                                                tidak mencukupi.
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="sm:text-right">
                                                    <p className="text-xs text-slate-500">
                                                        {formatRupiah(
                                                            item.harga,
                                                        )}{' '}
                                                        × {item.jumlah}
                                                    </p>
                                                    <p className="mt-1 font-bold text-slate-900">
                                                        {formatRupiah(
                                                            item.subtotal,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>

                            {/* RINGKASAN PEMBAYARAN */}
                            <aside className="lg:sticky lg:top-24">
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <div className="border-b border-slate-100 px-6 py-5">
                                        <h2 className="text-lg font-bold text-slate-900">
                                            Ringkasan Pembayaran
                                        </h2>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Periksa total pesanan Anda.
                                        </p>
                                    </div>

                                    <div className="space-y-4 px-6 py-5">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">
                                                Total Item
                                            </span>
                                            <span className="font-semibold text-slate-900">
                                                {totalItem}
                                            </span>
                                        </div>

                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">
                                                Subtotal
                                            </span>
                                            <span className="font-semibold text-slate-900">
                                                {formatRupiah(total)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between gap-3 text-sm">
                                            <span className="text-slate-500">
                                                Biaya Pengiriman
                                            </span>
                                            <span className="text-right font-medium text-slate-500">
                                                Sesuai ketentuan
                                            </span>
                                        </div>

                                        <div className="border-t border-dashed border-slate-200 pt-5">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="font-bold text-slate-900">
                                                    Total Pembayaran
                                                </span>
                                                <span className="text-xl font-bold text-red-600">
                                                    {formatRupiah(total)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mx-6 mb-5 rounded-xl bg-slate-50 p-4">
                                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                            <CreditCard
                                                size={18}
                                                className="text-red-600"
                                            />
                                            Metode Pembayaran
                                        </div>
                                        <p className="mt-2 text-xs leading-5 text-slate-500">
                                            Pembayaran online melalui Midtrans.
                                            Pilihan metode pembayaran tersedia
                                            setelah pesanan dibuat.
                                        </p>
                                    </div>

                                    <div className="px-6 pb-6">
                                        <button
                                            type="submit"
                                            disabled={
                                                form.processing ||
                                                adaItemTidakTersedia ||
                                                items.length === 0
                                            }
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-0.5 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                                        >
                                            {form.processing ? (
                                                <>
                                                    <LoaderCircle
                                                        size={19}
                                                        className="animate-spin"
                                                    />
                                                    Memproses...
                                                </>
                                            ) : (
                                                <>
                                                    <CreditCard size={19} />
                                                    Lanjut ke Pembayaran
                                                </>
                                            )}
                                        </button>

                                        {adaItemTidakTersedia && (
                                            <p className="mt-3 text-center text-xs leading-5 text-red-600">
                                                Periksa kembali item yang tidak
                                                tersedia sebelum melanjutkan
                                                checkout.
                                            </p>
                                        )}

                                        <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
                                            <ShieldCheck
                                                size={17}
                                                className="mt-0.5 shrink-0 text-green-600"
                                            />
                                            Data pesanan diproses dengan aman.
                                            Pembayaran menggunakan layanan
                                            Midtrans Sandbox.
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    href="/keranjang"
                                    className="mt-4 flex items-center justify-center gap-2 py-2 text-sm font-semibold text-slate-500 transition hover:text-red-600"
                                >
                                    <ArrowLeft size={16} />
                                    Kembali dan ubah keranjang
                                </Link>
                            </aside>
                        </div>
                    </form>
                </div>
            </div>
        </CustomerLayout>
    );
}
