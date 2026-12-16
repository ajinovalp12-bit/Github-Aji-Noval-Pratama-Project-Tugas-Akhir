import CustomerLayout from '@/layouts/customer_layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Minus,
    Plus,
    ShoppingCart,
    Trash2,
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    Package,
    Wrench,
    ShoppingBag,
    AlertCircle,
} from 'lucide-react';

interface CartItem {
    id_detail_keranjang: number;
    jenis_item: 'produk' | 'jasa';
    nama_item: string;
    jumlah: number;
    harga: number;
    subtotal: number;
    gambar_url: string | null;
    tersedia: boolean;
    satuan: string | null;
}

interface Props {
    items: CartItem[];
    total: number;
}

const rupiah = (value: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

export default function Keranjang({ items, total }: Props) {
    const { errors } = usePage().props as {
        errors: Record<string, string>;
    };
    const updateJumlah = (id: number, jumlah: number) => {
        if (jumlah < 1) return;

        router.patch(
            `/keranjang/item/${id}`,
            { jumlah },
            { preserveScroll: true },
        );
    };

    const hapusItem = (id: number) => {
        if (confirm('Yakin ingin menghapus item ini dari keranjang?')) {
            router.delete(`/keranjang/item/${id}`, {
                preserveScroll: true,
            });
        }
    };

    const totalItem = items.reduce((sum, item) => sum + item.jumlah, 0);

    const adaItemTidakTersedia = items.some((item) => !item.tersedia);

    return (
        <CustomerLayout>
            <Head title="Keranjang Belanja" />

            <div className="min-h-screen bg-gray-50">
                {/* HEADER */}
                <section className="relative overflow-hidden bg-[#101827]">
                    <div className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-full bg-red-600/20 blur-3xl" />

                    <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
                        <div className="inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2 text-xs font-bold tracking-wide text-red-300">
                            <ShoppingBag size={15} />
                            BELANJA DI CAHAYA INDO PROTEKSI
                        </div>

                        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                            Keranjang Belanja
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
                            Periksa kembali produk dan layanan jasa yang ingin
                            Anda pesan sebelum melanjutkan ke checkout.
                        </p>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
                    {items.length === 0 ? (
                        /* KERANJANG KOSONG */
                        <div className="rounded-3xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm sm:py-20">
                            <div className="mx-auto flex size-24 items-center justify-center rounded-3xl bg-red-50">
                                <ShoppingCart
                                    size={48}
                                    strokeWidth={1.4}
                                    className="text-red-500"
                                />
                            </div>

                            <h2 className="mt-7 text-2xl font-extrabold text-gray-900">
                                Keranjang Anda Masih Kosong
                            </h2>

                            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
                                Belum ada produk atau layanan jasa yang
                                ditambahkan. Yuk, temukan kebutuhan keselamatan
                                dan proteksi Anda.
                            </p>

                            <div className="mt-8 flex flex-wrap justify-center gap-3">
                                <Link
                                    href="/produk"
                                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                                >
                                    <Package size={18} />
                                    Lihat Produk
                                </Link>

                                <Link
                                    href="/jasa"
                                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-bold text-gray-700 transition hover:border-red-300 hover:text-red-600"
                                >
                                    <Wrench size={18} />
                                    Lihat Layanan Jasa
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* JUDUL DAFTAR */}
                            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-bold tracking-[0.18em] text-red-600 uppercase">
                                        Pesanan Anda
                                    </p>
                                    <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
                                        Daftar Belanja
                                    </h2>
                                </div>

                                <div className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600">
                                    <span className="font-bold text-gray-900">
                                        {totalItem}
                                    </span>{' '}
                                    item dalam keranjang
                                </div>
                            </div>

                            <div className="grid items-start gap-7 lg:grid-cols-3">
                                {/* DAFTAR ITEM */}
                                <div className="space-y-4 lg:col-span-2">
                                    {items.map((item) => (
                                        <div
                                            key={item.id_detail_keranjang}
                                            className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                                        >
                                            <div className="flex flex-col gap-5 sm:flex-row">
                                                {/* GAMBAR */}
                                                <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-3 sm:size-32">
                                                    {item.gambar_url ? (
                                                        <img
                                                            src={
                                                                item.gambar_url
                                                            }
                                                            alt={item.nama_item}
                                                            className="h-full w-full object-contain"
                                                        />
                                                    ) : (
                                                        <div className="flex size-16 items-center justify-center rounded-2xl bg-white">
                                                            {item.jenis_item ===
                                                            'produk' ? (
                                                                <Package
                                                                    size={34}
                                                                    className="text-gray-300"
                                                                />
                                                            ) : (
                                                                <Wrench
                                                                    size={34}
                                                                    className="text-gray-300"
                                                                />
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* INFORMASI ITEM */}
                                                <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
                                                    <div>
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold tracking-wide text-red-600 uppercase">
                                                            {item.jenis_item ===
                                                            'produk' ? (
                                                                <Package
                                                                    size={12}
                                                                />
                                                            ) : (
                                                                <Wrench
                                                                    size={12}
                                                                />
                                                            )}
                                                            {item.jenis_item}
                                                        </span>

                                                        <h3 className="mt-3 text-lg font-bold text-gray-900">
                                                            {item.nama_item ??
                                                                'Item tidak tersedia'}
                                                        </h3>

                                                        <p className="mt-1 text-sm font-medium text-gray-500">
                                                            {rupiah(
                                                                Number(
                                                                    item.harga,
                                                                ),
                                                            )}
                                                            {item.jenis_item ===
                                                                'jasa' &&
                                                            item.satuan
                                                                ? ` / ${item.satuan}`
                                                                : ''}
                                                        </p>

                                                        {!item.tersedia && (
                                                            <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs leading-5 font-medium text-red-700">
                                                                <AlertCircle
                                                                    size={16}
                                                                    className="mt-0.5 shrink-0"
                                                                />
                                                                Item tidak
                                                                tersedia atau
                                                                stok tidak
                                                                mencukupi.
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* JUMLAH DAN SUBTOTAL */}
                                                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-xs font-medium text-gray-400">
                                                                Jumlah
                                                            </span>
                                                            {errors.jumlah && (
                                                                <p className="mt-2 text-xs font-medium text-red-600">
                                                                    {
                                                                        errors.jumlah
                                                                    }
                                                                </p>
                                                            )}

                                                            <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50 p-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        updateJumlah(
                                                                            item.id_detail_keranjang,
                                                                            item.jumlah -
                                                                                1,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        item.jumlah <=
                                                                        1
                                                                    }
                                                                    aria-label="Kurangi jumlah"
                                                                    className="flex size-8 items-center justify-center rounded-lg text-gray-600 transition hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                                                >
                                                                    <Minus
                                                                        size={
                                                                            15
                                                                        }
                                                                    />
                                                                </button>

                                                                <span className="min-w-9 text-center text-sm font-bold text-gray-900">
                                                                    {
                                                                        item.jumlah
                                                                    }
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        updateJumlah(
                                                                            item.id_detail_keranjang,
                                                                            item.jumlah +
                                                                                1,
                                                                        )
                                                                    }
                                                                    aria-label="Tambah jumlah"
                                                                    className="flex size-8 items-center justify-center rounded-lg text-gray-600 transition hover:bg-white hover:text-red-600"
                                                                >
                                                                    <Plus
                                                                        size={
                                                                            15
                                                                        }
                                                                    />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-4">
                                                            <div className="text-right">
                                                                <p className="text-[10px] font-medium tracking-wide text-gray-400 uppercase">
                                                                    Subtotal
                                                                </p>
                                                                <p className="mt-1 font-extrabold text-gray-900">
                                                                    {rupiah(
                                                                        Number(
                                                                            item.subtotal,
                                                                        ),
                                                                    )}
                                                                </p>
                                                            </div>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    hapusItem(
                                                                        item.id_detail_keranjang,
                                                                    )
                                                                }
                                                                className="flex size-9 items-center justify-center rounded-lg border border-red-100 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                                                                title="Hapus item"
                                                                aria-label={`Hapus ${item.nama_item}`}
                                                            >
                                                                <Trash2
                                                                    size={17}
                                                                />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <Link
                                        href="/produk"
                                        className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-gray-500 transition hover:text-red-600"
                                    >
                                        <ArrowLeft size={16} />
                                        Lanjutkan Belanja
                                    </Link>
                                </div>

                                {/* RINGKASAN */}
                                <aside className="lg:sticky lg:top-24">
                                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                        <div className="bg-[#101827] p-6">
                                            <h2 className="text-lg font-bold text-white">
                                                Ringkasan Belanja
                                            </h2>
                                            <p className="mt-1 text-xs text-gray-300">
                                                Periksa total pesanan Anda.
                                            </p>
                                        </div>

                                        <div className="p-6">
                                            <div className="flex justify-between text-sm text-gray-500">
                                                <span>Total item</span>
                                                <span className="font-bold text-gray-900">
                                                    {totalItem}
                                                </span>
                                            </div>

                                            <div className="mt-4 flex justify-between text-sm text-gray-500">
                                                <span>Jenis pesanan</span>
                                                <span className="font-semibold text-gray-900">
                                                    {new Set(
                                                        items.map(
                                                            (item) =>
                                                                item.jenis_item,
                                                        ),
                                                    ).size === 2
                                                        ? 'Produk & Jasa'
                                                        : items[0]
                                                                .jenis_item ===
                                                            'produk'
                                                          ? 'Produk'
                                                          : 'Jasa'}
                                                </span>
                                            </div>

                                            <div className="my-5 border-t border-dashed border-gray-200" />

                                            <div className="flex items-center justify-between gap-3">
                                                <span className="font-bold text-gray-800">
                                                    Total Harga
                                                </span>
                                                <span className="text-xl font-extrabold text-red-600">
                                                    {rupiah(Number(total))}
                                                </span>
                                            </div>

                                            {adaItemTidakTersedia && (
                                                <div className="mt-5 flex gap-2 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">
                                                    <AlertCircle
                                                        size={17}
                                                        className="mt-0.5 shrink-0"
                                                    />
                                                    Periksa kembali item yang
                                                    tidak tersedia sebelum
                                                    melanjutkan.
                                                </div>
                                            )}

                                            <button
                                                type="button"
                                                disabled={adaItemTidakTersedia}
                                                onClick={() =>
                                                    router.visit(
                                                        '/keranjang/checkout',
                                                    )
                                                }
                                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-none"
                                            >
                                                Lanjut ke Checkout
                                                <ArrowRight size={18} />
                                            </button>

                                            <div className="mt-5 flex items-start gap-2 rounded-xl bg-gray-50 p-3">
                                                <ShieldCheck
                                                    size={17}
                                                    className="mt-0.5 shrink-0 text-green-600"
                                                />
                                                <p className="text-[11px] leading-5 text-gray-500">
                                                    Harga dan ketersediaan akan
                                                    diperiksa kembali saat
                                                    checkout.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </aside>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </CustomerLayout>
    );
}
