import { Head, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import {
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    Save,
    CheckCircle2,
    AlertCircle,
    User,
} from 'lucide-react';
import CustomerLayout from '@/layouts/customer_layout';

interface Props {
    pelanggan: {
        name: string;
        email: string;
        phone: string | null;
    };
}

export default function ProfilIndex({ pelanggan }: Props) {
    const [successMessage, setSuccessMessage] = useState('');

    const { data, setData, put, processing, errors } = useForm({
        name: pelanggan.name ?? '',
        email: pelanggan.email ?? '',
        phone: pelanggan.phone ?? '',
    });

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSuccessMessage('');

        put('/profil', {
            preserveScroll: true,
            onSuccess: () => {
                setSuccessMessage('Profil berhasil diperbarui.');
            },
        });
    };

    const initial = data.name.trim().charAt(0).toUpperCase() || 'P';

    return (
        <CustomerLayout>
            <Head title="Profil Saya" />

            <div className="min-h-screen bg-slate-50 pb-16">
                {/* HEADER */}
                <div className="bg-slate-950">
                    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300">
                            <ShieldCheck size={15} />
                            Akun Pelanggan
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                            Profil Saya
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                            Kelola informasi akun dan data pribadi Anda untuk
                            memudahkan proses pemesanan produk dan layanan jasa.
                        </p>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
                    <div className="grid items-start gap-6 lg:grid-cols-3">
                        {/* INFORMASI AKUN */}
                        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="bg-gradient-to-br from-red-50 via-white to-white px-6 pt-8 pb-7">
                                <div className="flex flex-col items-center text-center">
                                    <div className="relative flex size-24 items-center justify-center rounded-full border-4 border-white bg-red-100 text-3xl font-bold text-red-600 shadow-md">
                                        {initial}
                                        <span className="absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full border-2 border-white bg-green-500 text-white">
                                            <CheckCircle2 size={15} />
                                        </span>
                                    </div>

                                    <h2 className="mt-4 text-lg font-bold break-words text-slate-900">
                                        {data.name || 'Pelanggan'}
                                    </h2>

                                    <p className="mt-1 text-sm break-all text-slate-500">
                                        {data.email}
                                    </p>

                                    <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                                        <ShieldCheck size={14} />
                                        Akun Pelanggan
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-slate-100 px-6 py-6">
                                <h3 className="mb-5 text-sm font-bold text-slate-900">
                                    Informasi Akun
                                </h3>

                                <div className="space-y-5">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                                            <UserRound size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-slate-500">
                                                Nama Lengkap
                                            </p>
                                            <p className="mt-1 text-sm font-semibold break-words text-slate-800">
                                                {data.name || 'Belum diisi'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                                            <Mail size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-slate-500">
                                                Alamat Email
                                            </p>
                                            <p className="mt-1 text-sm font-semibold break-all text-slate-800">
                                                {data.email}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                                            <Phone size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-slate-500">
                                                Nomor Telepon
                                            </p>
                                            <p className="mt-1 text-sm font-semibold break-words text-slate-800">
                                                {data.phone || 'Belum diisi'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
                                <div className="flex items-start gap-2 text-xs leading-5 text-slate-500">
                                    <ShieldCheck
                                        size={16}
                                        className="mt-0.5 shrink-0 text-green-600"
                                    />
                                    Informasi akun Anda digunakan untuk
                                    keperluan pemesanan dan komunikasi.
                                </div>
                            </div>
                        </aside>

                        {/* FORM EDIT PROFIL */}
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
                            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                    <User size={21} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Edit Informasi Pribadi
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                                        Perbarui data akun Anda melalui formulir
                                        berikut.
                                    </p>
                                </div>
                            </div>

                            <div className="p-5 sm:p-7">
                                {successMessage && (
                                    <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                                        <CheckCircle2
                                            size={19}
                                            className="mt-0.5 shrink-0"
                                        />
                                        <p>{successMessage}</p>
                                    </div>
                                )}

                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-6"
                                >
                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="mb-2 block text-sm font-semibold text-slate-700"
                                        >
                                            Nama Lengkap
                                        </label>

                                        <div className="relative">
                                            <UserRound
                                                size={18}
                                                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                                            />
                                            <input
                                                id="name"
                                                type="text"
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Masukkan nama lengkap"
                                                aria-invalid={!!errors.name}
                                                className={`w-full rounded-xl border py-3 pr-4 pl-11 text-sm transition outline-none placeholder:text-slate-400 focus:ring-4 ${
                                                    errors.name
                                                        ? 'border-red-400 focus:border-red-500 focus:ring-red-50'
                                                        : 'border-slate-200 focus:border-red-500 focus:ring-red-50'
                                                }`}
                                            />
                                        </div>

                                        {errors.name && (
                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                                                <AlertCircle size={14} />
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-sm font-semibold text-slate-700"
                                        >
                                            Alamat Email
                                        </label>

                                        <div className="relative">
                                            <Mail
                                                size={18}
                                                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                                            />
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Masukkan alamat email"
                                                aria-invalid={!!errors.email}
                                                className={`w-full rounded-xl border py-3 pr-4 pl-11 text-sm transition outline-none placeholder:text-slate-400 focus:ring-4 ${
                                                    errors.email
                                                        ? 'border-red-400 focus:border-red-500 focus:ring-red-50'
                                                        : 'border-slate-200 focus:border-red-500 focus:ring-red-50'
                                                }`}
                                            />
                                        </div>

                                        {errors.email && (
                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                                                <AlertCircle size={14} />
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="phone"
                                            className="mb-2 block text-sm font-semibold text-slate-700"
                                        >
                                            Nomor Telepon
                                        </label>

                                        <div className="relative">
                                            <Phone
                                                size={18}
                                                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                                            />
                                            <input
                                                id="phone"
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Contoh: 081234567890"
                                                aria-invalid={!!errors.phone}
                                                className={`w-full rounded-xl border py-3 pr-4 pl-11 text-sm transition outline-none placeholder:text-slate-400 focus:ring-4 ${
                                                    errors.phone
                                                        ? 'border-red-400 focus:border-red-500 focus:ring-red-50'
                                                        : 'border-slate-200 focus:border-red-500 focus:ring-red-50'
                                                }`}
                                            />
                                        </div>

                                        {errors.phone && (
                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                                                <AlertCircle size={14} />
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                                        <p className="text-xs leading-5 text-slate-500">
                                            Pastikan data yang dimasukkan sudah
                                            benar sebelum disimpan.
                                        </p>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/15 transition hover:-translate-y-0.5 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
                                        >
                                            {processing ? (
                                                <>
                                                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                    Menyimpan...
                                                </>
                                            ) : (
                                                <>
                                                    <Save size={18} />
                                                    Simpan Perubahan
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </CustomerLayout>
    );
}
