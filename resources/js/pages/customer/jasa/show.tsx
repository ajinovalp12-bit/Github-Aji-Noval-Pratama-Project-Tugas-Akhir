import CustomerLayout from '@/layouts/customer_layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Wrench,
    ShoppingCart,
    ShieldCheck,
    CheckCircle2,
    ClipboardCheck,
    ArrowRight,
} from 'lucide-react';

interface Jasa {
    id_jasa: number;
    nama_jasa: string;
    deskripsi: string | null;
    harga: number | string;
    satuan: string | null;
    gambar_url: string | null;
}

interface Props {
    jasa: Jasa;
}

const rupiah = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

export default function Show({ jasa }: Props) {
    const tambahKeranjang = () => {
        router.post(`/keranjang/jasa/${jasa.id_jasa}`, {
            jumlah: 1,
        });
    };

    return (
        <CustomerLayout>
            <Head title={`${jasa.nama_jasa} - Layanan Jasa`} />

            <section className="min-h-screen bg-gray-50 py-10 sm:py-14">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">

                    {/* BREADCRUMB */}
                    <Link
                        href="/jasa"
                        className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-red-600"
                    >
                        <ArrowLeft size={17} />
                        Kembali ke layanan jasa
                    </Link>

                    {/* DETAIL LAYANAN */}
                    <div className="grid overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm lg:grid-cols-2">

                        {/* GAMBAR */}
                        <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden bg-gray-100 p-8 sm:min-h-[480px]">
                            <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-red-100/70 blur-3xl" />

                            {jasa.gambar_url ? (
                                <img
                                    src={jasa.gambar_url}
                                    alt={jasa.nama_jasa}
                                    className="relative z-10 max-h-[460px] w-full object-contain"
                                />
                            ) : (
                                <div className="relative z-10 flex size-32 items-center justify-center rounded-3xl bg-white shadow-sm">
                                    <Wrench
                                        size={65}
                                        strokeWidth={1.3}
                                        className="text-gray-300"
                                    />
                                </div>
                            )}

                            <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/95 px-4 py-2 text-xs font-bold text-gray-700 shadow-sm">
                                <ShieldCheck
                                    size={15}
                                    className="text-red-600"
                                />
                                Layanan Cahaya Indo Proteksi
                            </div>
                        </div>

                        {/* INFORMASI */}
                        <div className="flex flex-col p-6 sm:p-10 lg:p-12">
                            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-wide text-red-600">
                                <Wrench size={14} />
                                Layanan Jasa
                            </div>

                            <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl">
                                {jasa.nama_jasa}
                            </h1>

                            <p className="mt-4 text-sm leading-7 text-gray-500">
                                Layanan profesional untuk mendukung kebutuhan
                                keselamatan dan proteksi kebakaran Anda.
                            </p>

                            {/* HARGA */}
                            <div className="mt-8 rounded-2xl border border-red-100 bg-red-50/70 p-5">
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                    Biaya Layanan
                                </p>

                                <p className="mt-2 text-3xl font-extrabold text-red-600">
                                    {rupiah(jasa.harga)}
                                    {jasa.satuan && (
                                        <span className="ml-1 text-base font-semibold text-gray-500">
                                            / {jasa.satuan}
                                        </span>
                                    )}
                                </p>
                            </div>

                            {/* INFORMASI */}
                            <div className="mt-7 space-y-4">
                                <div className="flex items-start gap-3">
                                    <CheckCircle2
                                        size={20}
                                        className="mt-0.5 shrink-0 text-green-600"
                                    />
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">
                                            Layanan sesuai kebutuhan
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-gray-500">
                                            Pilih layanan yang ingin Anda pesan
                                            melalui keranjang belanja.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <ShieldCheck
                                        size={20}
                                        className="mt-0.5 shrink-0 text-red-600"
                                    />
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">
                                            Fokus pada keselamatan
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-gray-500">
                                            Mendukung kebutuhan proteksi
                                            kebakaran dan keselamatan.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* TOMBOL */}
                            <button
                                type="button"
                                onClick={tambahKeranjang}
                                className="mt-9 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700 active:scale-[0.99]"
                            >
                                <ShoppingCart size={19} />
                                Tambah ke Keranjang
                                <ArrowRight size={17} />
                            </button>

                            <Link
                                href="/jasa"
                                className="mt-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-red-600"
                            >
                                <ArrowLeft size={16} />
                                Lihat layanan lainnya
                            </Link>
                        </div>
                    </div>

                    {/* DESKRIPSI */}
                    <div className="mt-8 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9">
                        <div className="flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-red-50">
                                <ClipboardCheck
                                    size={22}
                                    className="text-red-600"
                                />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Deskripsi Layanan
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Informasi lengkap mengenai layanan
                                </p>
                            </div>
                        </div>

                        <p className="mt-6 whitespace-pre-line text-sm leading-8 text-gray-600">
                            {jasa.deskripsi ||
                                'Belum ada deskripsi layanan.'}
                        </p>
                    </div>
                </div>
            </section>
        </CustomerLayout>
    );
}
