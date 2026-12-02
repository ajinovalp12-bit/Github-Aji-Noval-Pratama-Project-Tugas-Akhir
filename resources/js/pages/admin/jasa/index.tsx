import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin_layout';
import {
    Plus,
    Search,
    Wrench,
    CheckCircle2,
    Ban,
    Pencil,
    Trash2,
    X,
    Save,
    ImagePlus,
    RotateCcw,
    ClipboardList,
} from 'lucide-react';

interface Jasa {
    id_jasa: number;
    nama_jasa: string;
    deskripsi: string | null;
    harga: number;
    satuan: string | null;
    gambar: string | null;
    status: string;
}

interface Props {
    jasa: Jasa[];
}

const formAwal = {
    nama_jasa: '',
    deskripsi: '',
    harga: '',
    satuan: '',
    status: 'aktif',
};

const formatRupiah = (nilai: number) =>
    Number(nilai).toLocaleString('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    });

function JasaIndex({ jasa }: Props) {
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState(formAwal);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const [gambar, setGambar] = useState<File | null>(null);
    const [previewGambar, setPreviewGambar] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('semua');

    const totalAktif = jasa.filter((item) => item.status === 'aktif').length;
    const totalNonaktif = jasa.filter(
        (item) => item.status === 'nonaktif',
    ).length;

    const filteredJasa = useMemo(() => {
        const kataKunci = search.toLowerCase().trim();

        return jasa.filter((item) => {
            const cocokSearch = item.nama_jasa
                .toLowerCase()
                .includes(kataKunci);
            const cocokStatus =
                filterStatus === 'semua' || item.status === filterStatus;

            return cocokSearch && cocokStatus;
        });
    }, [jasa, search, filterStatus]);

    function resetForm() {
        setForm({ ...formAwal });
        setGambar(null);
        setPreviewGambar(null);
        setEditId(null);
        setErrors({});
    }

    function tutupForm() {
        setShowForm(false);
        resetForm();
    }

    function bukaTambah() {
        resetForm();
        setShowForm(true);
    }

    function bukaEdit(item: Jasa) {
        setEditId(item.id_jasa);
        setForm({
            nama_jasa: item.nama_jasa,
            deskripsi: item.deskripsi ?? '',
            harga: String(item.harga),
            satuan: item.satuan ?? '',
            status: item.status,
        });
        setGambar(null);
        setPreviewGambar(item.gambar ? `/storage/${item.gambar}` : null);
        setErrors({});
        setShowForm(true);
    }

    function handlePilihGambar(file: File | null) {
        setGambar(file);

        if (file) {
            setPreviewGambar(URL.createObjectURL(file));
        } else {
            const jasaLama = jasa.find((item) => item.id_jasa === editId);
            setPreviewGambar(
                jasaLama?.gambar ? `/storage/${jasaLama.gambar}` : null,
            );
        }
    }

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const data = new FormData();

        Object.entries(form).forEach(([key, value]) => {
            data.append(key, value);
        });

        if (gambar) {
            data.append('gambar', gambar);
        }

        const isEdit = editId !== null;

        if (isEdit) {
            data.append('_method', 'put');
        }

        router.post(isEdit ? `/admin/jasa/${editId}` : '/admin/jasa', data, {
            forceFormData: true,
            onError: (validationErrors) => {
                setErrors(validationErrors as Record<string, string>);
            },
            onSuccess: () => {
                tutupForm();
            },
            onFinish: () => setProcessing(false),
        });
    }

    function handleDelete(item: Jasa) {
        const yakin = window.confirm(
            `Apakah kamu yakin ingin menghapus jasa "${item.nama_jasa}"?`,
        );

        if (yakin) {
            router.delete(`/admin/jasa/${item.id_jasa}`);
        }
    }

    function resetFilter() {
        setSearch('');
        setFilterStatus('semua');
    }

    const statistik = [
        {
            label: 'Total Jasa',
            nilai: jasa.length,
            keterangan: 'Seluruh layanan terdaftar',
            icon: ClipboardList,
            warna: 'bg-blue-50 text-blue-700',
        },
        {
            label: 'Jasa Aktif',
            nilai: totalAktif,
            keterangan: 'Layanan tersedia dipesan',
            icon: CheckCircle2,
            warna: 'bg-green-50 text-green-700',
        },
        {
            label: 'Jasa Nonaktif',
            nilai: totalNonaktif,
            keterangan: 'Layanan tidak ditawarkan',
            icon: Ban,
            warna: 'bg-gray-100 text-gray-600',
        },
    ];

    return (
        <>
            <Head title="Data Jasa" />

            <div className="min-h-screen space-y-6 bg-gray-50/70">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-1 flex items-center gap-2 text-sm text-gray-500">
                            <Wrench size={16} />
                            <span>Manajemen Layanan</span>
                        </div>

                        <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                            Data Jasa
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Kelola layanan jasa CV Cahaya Indo Proteksi.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={bukaTambah}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
                    >
                        <Plus size={18} />
                        Tambah Jasa
                    </button>
                </div>

                {/* Statistik */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {statistik.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">
                                            {item.label}
                                        </p>
                                        <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
                                            {item.nilai}
                                        </p>
                                    </div>

                                    <div
                                        className={`rounded-xl p-3 ${item.warna}`}
                                    >
                                        <Icon size={21} />
                                    </div>
                                </div>

                                <p className="mt-3 text-xs text-gray-400">
                                    {item.keterangan}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Form Tambah / Edit */}
                {showForm && (
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    {editId !== null
                                        ? 'Edit Jasa'
                                        : 'Tambah Jasa Baru'}
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Lengkapi informasi layanan jasa di bawah
                                    ini.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={tutupForm}
                                disabled={processing}
                                aria-label="Tutup form"
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6 p-6">
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Nama Jasa{' '}
                                        <span className="text-red-600">*</span>
                                    </label>

                                    <input
                                        type="text"
                                        value={form.nama_jasa}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                nama_jasa: e.target.value,
                                            })
                                        }
                                        placeholder="Contoh: Refill APAR"
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    />

                                    {errors.nama_jasa && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.nama_jasa}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Harga (Rp){' '}
                                        <span className="text-red-600">*</span>
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        value={form.harga}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                harga: e.target.value,
                                            })
                                        }
                                        placeholder="Contoh: 150000"
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    />

                                    {errors.harga && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.harga}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Satuan
                                    </label>

                                    <input
                                        type="text"
                                        value={form.satuan}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                satuan: e.target.value,
                                            })
                                        }
                                        placeholder="Contoh: Per tabung"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    />

                                    {errors.satuan && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.satuan}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Status Jasa{' '}
                                        <span className="text-red-600">*</span>
                                    </label>

                                    <select
                                        value={form.status}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                status: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 transition outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    >
                                        <option value="aktif">Aktif</option>
                                        <option value="nonaktif">
                                            Nonaktif
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Deskripsi Jasa
                                </label>

                                <textarea
                                    value={form.deskripsi}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            deskripsi: e.target.value,
                                        })
                                    }
                                    rows={4}
                                    placeholder="Tuliskan informasi atau detail layanan jasa..."
                                    className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                />

                                {errors.deskripsi && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.deskripsi}
                                    </p>
                                )}
                            </div>

                            {/* Upload Gambar */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Gambar Jasa
                                </label>

                                <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5">
                                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                                        <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">
                                            {previewGambar ? (
                                                <img
                                                    src={previewGambar}
                                                    alt="Preview jasa"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center gap-2 text-gray-400">
                                                    <ImagePlus size={30} />
                                                    <span className="text-xs">
                                                        Belum ada gambar
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={(e) =>
                                                    handlePilihGambar(
                                                        e.target.files?.[0] ??
                                                            null,
                                                    )
                                                }
                                                className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-red-700 hover:file:bg-red-100"
                                            />

                                            <p className="mt-3 text-xs leading-5 text-gray-500">
                                                Format JPG, JPEG, PNG, atau
                                                WEBP. Ukuran maksimal 2 MB.
                                                {editId !== null &&
                                                    ' Kosongkan jika tidak ingin mengganti gambar lama.'}
                                            </p>

                                            {errors.gambar && (
                                                <p className="mt-2 text-xs text-red-600">
                                                    {errors.gambar}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Tombol Form */}
                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={tutupForm}
                                    disabled={processing}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Save size={17} />
                                    {processing
                                        ? 'Menyimpan...'
                                        : editId !== null
                                          ? 'Simpan Perubahan'
                                          : 'Simpan Jasa'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Daftar Jasa */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-6 py-5">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Daftar Jasa
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Menampilkan {filteredJasa.length} dari{' '}
                                    {jasa.length} jasa.
                                </p>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <Wrench size={15} />
                                Data layanan perusahaan
                            </div>
                        </div>

                        {/* Pencarian dan Filter */}
                        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                            <div className="relative md:col-span-2">
                                <Search
                                    size={18}
                                    className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama jasa..."
                                    className="w-full rounded-xl border border-gray-200 py-3 pr-4 pl-10 text-sm transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                />
                            </div>

                            <select
                                value={filterStatus}
                                onChange={(e) =>
                                    setFilterStatus(e.target.value)
                                }
                                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                            >
                                <option value="semua">Semua Status</option>
                                <option value="aktif">Aktif</option>
                                <option value="nonaktif">Nonaktif</option>
                            </select>
                        </div>

                        {(search || filterStatus !== 'semua') && (
                            <button
                                type="button"
                                onClick={resetFilter}
                                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-800"
                            >
                                <RotateCcw size={13} />
                                Reset filter
                            </button>
                        )}
                    </div>

                    {/* Tabel */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50/80 text-gray-600">
                                <tr>
                                    <th className="w-14 px-5 py-4 text-center font-semibold">
                                        No.
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Layanan Jasa
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Harga
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Satuan
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Status
                                    </th>
                                    <th className="px-5 py-4 text-center font-semibold">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filteredJasa.length > 0 ? (
                                    filteredJasa.map((item, index) => (
                                        <tr
                                            key={item.id_jasa}
                                            className="transition hover:bg-gray-50/70"
                                        >
                                            <td className="px-5 py-4 text-center text-sm text-gray-500">
                                                {index + 1}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex min-w-[220px] items-center gap-3">
                                                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                                                        {item.gambar ? (
                                                            <img
                                                                src={`/storage/${item.gambar}`}
                                                                alt={
                                                                    item.nama_jasa
                                                                }
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center text-gray-300">
                                                                <Wrench
                                                                    size={21}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-gray-800">
                                                            {item.nama_jasa}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-gray-400">
                                                            ID #{item.id_jasa}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 font-semibold whitespace-nowrap text-gray-800">
                                                {formatRupiah(item.harga)}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {item.satuan || '-'}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                        item.status === 'aktif'
                                                            ? 'bg-green-50 text-green-700'
                                                            : 'bg-gray-100 text-gray-600'
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            item.status ===
                                                            'aktif'
                                                                ? 'bg-green-600'
                                                                : 'bg-gray-400'
                                                        }`}
                                                    />
                                                    {item.status === 'aktif'
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            bukaEdit(item)
                                                        }
                                                        title="Edit jasa"
                                                        className="rounded-lg border border-blue-100 bg-blue-50 p-2 text-blue-700 transition hover:bg-blue-100"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(item)
                                                        }
                                                        title="Hapus jasa"
                                                        className="rounded-lg border border-red-100 bg-red-50 p-2 text-red-700 transition hover:bg-red-100"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="flex flex-col items-center">
                                                <div className="mb-3 rounded-2xl bg-gray-100 p-4 text-gray-400">
                                                    <Wrench size={28} />
                                                </div>
                                                <p className="font-semibold text-gray-700">
                                                    Jasa tidak ditemukan
                                                </p>
                                                <p className="mt-1 text-sm text-gray-400">
                                                    Coba ubah kata kunci atau
                                                    filter pencarian.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-gray-100 bg-gray-50/60 px-6 py-4">
                        <p className="text-xs text-gray-500">
                            Menampilkan {filteredJasa.length} jasa dari total{' '}
                            {jasa.length} data.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

JasaIndex.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default JasaIndex;
