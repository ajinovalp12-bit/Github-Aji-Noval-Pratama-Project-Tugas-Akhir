import AdminLayout from '@/layouts/admin_layout';
import { Head, useForm } from '@inertiajs/react';
import { useState, type ReactNode, type FormEvent } from 'react';
import {
    UserRound,
    ShieldCheck,
    Building2,
    Save,
    LockKeyhole,
    Mail,
    Phone,
    MapPin,
    FileText,
    Eye,
    EyeOff,
    CheckCircle2,
} from 'lucide-react';

interface Admin {
    name: string;
    email: string;
}

interface Perusahaan {
    nama_perusahaan: string;
    alamat: string | null;
    nomor_telepon: string | null;
    email: string | null;
    deskripsi: string | null;
}

interface Props {
    admin: Admin;
    perusahaan: Perusahaan;
}

function PengaturanIndex({ admin, perusahaan }: Props) {
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const profileForm = useForm({
        name: admin.name,
        email: admin.email,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const perusahaanForm = useForm({
        nama_perusahaan: perusahaan.nama_perusahaan ?? '',
        alamat: perusahaan.alamat ?? '',
        nomor_telepon: perusahaan.nomor_telepon ?? '',
        email: perusahaan.email ?? '',
        deskripsi: perusahaan.deskripsi ?? '',
    });

    const inputClass =
        'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-red-400 focus:ring-4 focus:ring-red-50';

    const labelClass = 'mb-2 block text-sm font-semibold text-gray-700';

    const errorClass =
        'mt-2 flex items-center gap-1 text-xs font-medium text-red-600';

    const buttonClass =
        'inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60';

    const submitProfile = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        profileForm.put('/admin/pengaturan/profil');
    };

    const submitPassword = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        passwordForm.put('/admin/pengaturan/password', {
            onSuccess: () => passwordForm.reset(),
        });
    };

    const submitPerusahaan = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        perusahaanForm.put('/admin/pengaturan/perusahaan');
    };

    const SectionHeader = ({
        icon,
        title,
        description,
    }: {
        icon: ReactNode;
        title: string;
        description: string;
    }) => (
        <div className="mb-6 flex items-start gap-4 border-b border-gray-100 pb-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                {icon}
            </div>
            <div>
                <h2 className="text-base font-bold text-gray-900">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-500">
                    {description}
                </p>
            </div>
        </div>
    );

    const SuccessMessage = ({ children }: { children: ReactNode }) => (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            <CheckCircle2 size={17} className="shrink-0" />
            {children}
        </div>
    );

    const FieldError = ({ message }: { message?: string }) =>
        message ? <p className={errorClass}>{message}</p> : null;

    const PasswordInput = ({
        label,
        value,
        onChange,
        visible,
        onToggle,
        autoComplete,
        error,
    }: {
        label: string;
        value: string;
        onChange: (value: string) => void;
        visible: boolean;
        onToggle: () => void;
        autoComplete: string;
        error?: string;
    }) => (
        <div>
            <label className={labelClass}>{label}</label>
            <div className="relative">
                <input
                    type={visible ? 'text' : 'password'}
                    autoComplete={autoComplete}
                    className={`${inputClass} pr-12`}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
                <button
                    type="button"
                    onClick={onToggle}
                    aria-label={
                        visible ? 'Sembunyikan password' : 'Tampilkan password'
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                    {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            <FieldError message={error} />
        </div>
    );

    return (
        <>
            <Head title="Pengaturan" />

            <div className="mx-auto w-full max-w-7xl space-y-7">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-red-600 uppercase">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                            Administrasi
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                            Pengaturan
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Kelola profil admin, keamanan akun, dan informasi
                            perusahaan.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 shadow-sm">
                        <ShieldCheck size={17} className="text-green-600" />
                        Pengaturan Akun
                    </div>
                </div>

                <div className="grid gap-6 xl:grid-cols-2">
                    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
                        <SectionHeader
                            icon={<UserRound size={21} />}
                            title="Profil Admin"
                            description="Perbarui nama dan alamat email akun administrator."
                        />

                        {profileForm.wasSuccessful && (
                            <SuccessMessage>
                                Profil admin berhasil diperbarui.
                            </SuccessMessage>
                        )}

                        <form onSubmit={submitProfile} className="space-y-5">
                            <div>
                                <label className={labelClass}>Nama Admin</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    value={profileForm.data.name}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                />
                                <FieldError message={profileForm.errors.name} />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Email Admin
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={17}
                                        className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="email"
                                        className={`${inputClass} pl-11`}
                                        value={profileForm.data.email}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <FieldError
                                    message={profileForm.errors.email}
                                />
                            </div>

                            <div className="flex justify-end border-t border-gray-100 pt-5">
                                <button
                                    type="submit"
                                    disabled={profileForm.processing}
                                    className={buttonClass}
                                >
                                    <Save size={16} />
                                    {profileForm.processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Profil'}
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
                        <SectionHeader
                            icon={<LockKeyhole size={21} />}
                            title="Keamanan Akun"
                            description="Ganti password administrator secara berkala untuk menjaga keamanan akun."
                        />

                        {passwordForm.wasSuccessful && (
                            <SuccessMessage>
                                Password berhasil diperbarui.
                            </SuccessMessage>
                        )}

                        <form onSubmit={submitPassword} className="space-y-5">
                            <PasswordInput
                                label="Password Lama"
                                value={passwordForm.data.current_password}
                                onChange={(value) =>
                                    passwordForm.setData(
                                        'current_password',
                                        value,
                                    )
                                }
                                visible={showCurrentPassword}
                                onToggle={() =>
                                    setShowCurrentPassword(!showCurrentPassword)
                                }
                                autoComplete="current-password"
                                error={passwordForm.errors.current_password}
                            />

                            <PasswordInput
                                label="Password Baru"
                                value={passwordForm.data.password}
                                onChange={(value) =>
                                    passwordForm.setData('password', value)
                                }
                                visible={showNewPassword}
                                onToggle={() =>
                                    setShowNewPassword(!showNewPassword)
                                }
                                autoComplete="new-password"
                                error={passwordForm.errors.password}
                            />

                            <PasswordInput
                                label="Konfirmasi Password Baru"
                                value={passwordForm.data.password_confirmation}
                                onChange={(value) =>
                                    passwordForm.setData(
                                        'password_confirmation',
                                        value,
                                    )
                                }
                                visible={showConfirmation}
                                onToggle={() =>
                                    setShowConfirmation(!showConfirmation)
                                }
                                autoComplete="new-password"
                            />

                            <div className="flex justify-end border-t border-gray-100 pt-5">
                                <button
                                    type="submit"
                                    disabled={passwordForm.processing}
                                    className={buttonClass}
                                >
                                    <ShieldCheck size={16} />
                                    {passwordForm.processing
                                        ? 'Menyimpan...'
                                        : 'Ubah Password'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>

                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
                    <SectionHeader
                        icon={<Building2 size={21} />}
                        title="Informasi Perusahaan"
                        description="Kelola identitas dan informasi CV Cahaya Indo Proteksi yang digunakan pada sistem."
                    />

                    {perusahaanForm.wasSuccessful && (
                        <SuccessMessage>
                            Informasi perusahaan berhasil diperbarui.
                        </SuccessMessage>
                    )}

                    <form onSubmit={submitPerusahaan} className="space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="md:col-span-2">
                                <label className={labelClass}>
                                    Nama Perusahaan
                                </label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    value={perusahaanForm.data.nama_perusahaan}
                                    onChange={(e) =>
                                        perusahaanForm.setData(
                                            'nama_perusahaan',
                                            e.target.value,
                                        )
                                    }
                                />
                                <FieldError
                                    message={
                                        perusahaanForm.errors.nama_perusahaan
                                    }
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className={labelClass}>
                                    Alamat Perusahaan
                                </label>
                                <div className="relative">
                                    <MapPin
                                        size={17}
                                        className="absolute top-4 left-4 text-gray-400"
                                    />
                                    <textarea
                                        rows={3}
                                        className={`${inputClass} resize-y pl-11`}
                                        value={perusahaanForm.data.alamat}
                                        onChange={(e) =>
                                            perusahaanForm.setData(
                                                'alamat',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <FieldError
                                    message={perusahaanForm.errors.alamat}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Nomor Telepon
                                </label>
                                <div className="relative">
                                    <Phone
                                        size={17}
                                        className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="text"
                                        className={`${inputClass} pl-11`}
                                        value={
                                            perusahaanForm.data.nomor_telepon
                                        }
                                        onChange={(e) =>
                                            perusahaanForm.setData(
                                                'nomor_telepon',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <FieldError
                                    message={
                                        perusahaanForm.errors.nomor_telepon
                                    }
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Email Perusahaan
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={17}
                                        className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="email"
                                        className={`${inputClass} pl-11`}
                                        value={perusahaanForm.data.email}
                                        onChange={(e) =>
                                            perusahaanForm.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <FieldError
                                    message={perusahaanForm.errors.email}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className={labelClass}>
                                    Deskripsi Perusahaan
                                </label>
                                <div className="relative">
                                    <FileText
                                        size={17}
                                        className="absolute top-4 left-4 text-gray-400"
                                    />
                                    <textarea
                                        rows={4}
                                        className={`${inputClass} resize-y pl-11`}
                                        value={perusahaanForm.data.deskripsi}
                                        onChange={(e) =>
                                            perusahaanForm.setData(
                                                'deskripsi',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Tuliskan deskripsi singkat perusahaan..."
                                    />
                                </div>
                                <FieldError
                                    message={perusahaanForm.errors.deskripsi}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end border-t border-gray-100 pt-5">
                            <button
                                type="submit"
                                disabled={perusahaanForm.processing}
                                className={buttonClass}
                            >
                                <Save size={16} />
                                {perusahaanForm.processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Informasi Perusahaan'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </>
    );
}

PengaturanIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default PengaturanIndex;
