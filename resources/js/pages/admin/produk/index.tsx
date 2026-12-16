import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin_layout';
import { toast } from 'sonner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Plus,
    Search,
    Package,
    CheckCircle2,
    Ban,
    AlertTriangle,
    Pencil,
    Trash2,
    X,
    Save,
    ImagePlus,
    RotateCcw,
    Boxes,
} from 'lucide-react';

interface Produk {
    id_produk: number;
    id_kategori: number;
    nama_produk: string;
    kode_produk: string;
    deskripsi: string | null;
    harga: number;
    stok: number;
    gambar: string | null;
    status: string;
    nama_kategori: string | null;
}

interface Kategori {
    id_kategori: number;
    nama_kategori: string;
}

interface ProdukPageProps {
    produk: Produk[];
    kategori: Kategori[];
}

const formAwal = {
    id_kategori: '',
    nama_produk: '',
    kode_produk: '',
    deskripsi: '',
    harga: '',
    stok: '0',
    status: 'aktif',
};

const formatRupiah = (nilai: number) =>
    Number(nilai).toLocaleString('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    });

function ProdukIndex({ produk, kategori }: ProdukPageProps) {
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState(formAwal);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const [gambar, setGambar] = useState<File | null>(null);
    const [previewGambar, setPreviewGambar] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [filterKategori, setFilterKategori] = useState('semua');
    const [filterStatus, setFilterStatus] = useState('semua');

    const totalAktif = produk.filter((item) => item.status === 'aktif').length;
    const totalNonaktif = produk.filter(
        (item) => item.status === 'nonaktif',
    ).length;
    const stokMenipis = produk.filter((item) => item.stok <= 5).length;

    const produkTersaring = useMemo(() => {
        const kataKunci = search.toLowerCase().trim();

        return produk.filter((item) => {
            const cocokSearch =
                item.nama_produk.toLowerCase().includes(kataKunci) ||
                item.kode_produk.toLowerCase().includes(kataKunci);

            const cocokKategori =
                filterKategori === 'semua' ||
                String(item.id_kategori) === filterKategori;

            const cocokStatus =
                filterStatus === 'semua' || item.status === filterStatus;

            return cocokSearch && cocokKategori && cocokStatus;
        });
    }, [produk, search, filterKategori, filterStatus]);

    function resetForm() {
        setShowForm(false);
        setEditId(null);
        setForm({ ...formAwal });
        setGambar(null);
        setPreviewGambar(null);
        setErrors({});
    }

    function bukaTambah() {
        setEditId(null);
        setForm({ ...formAwal });
        setGambar(null);
        setPreviewGambar(null);
        setErrors({});
        setShowForm(true);
    }

    function bukaEdit(item: Produk) {
        setEditId(item.id_produk);
        setForm({
            id_kategori: String(item.id_kategori),
            nama_produk: item.nama_produk,
            kode_produk: item.kode_produk,
            deskripsi: item.deskripsi ?? '',
            harga: String(item.harga),
            stok: String(item.stok),
            status: item.status,
        });
        setErrors({});
        setGambar(null);
        setPreviewGambar(item.gambar ? `/storage/${item.gambar}` : null);
        setShowForm(true);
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

        router.post(
            isEdit ? `/admin/produk/${editId}` : '/admin/produk',
            data,
            {
                forceFormData: true,
                onError: (validationErrors) => {
                    setErrors(validationErrors as Record<string, string>);
                },
                onSuccess: () => {
                    toast.success(
                        isEdit
                            ? 'Produk berhasil diperbarui.'
                            : 'Produk berhasil ditambahkan.',
                    );
                    resetForm();
                },
                onFinish: () => {
                    setProcessing(false);
                },
            },
        );
    }

    function handlePilihGambar(file: File | null) {
        setGambar(file);

        if (file) {
            setPreviewGambar(URL.createObjectURL(file));
        } else {
            setPreviewGambar(
                editId !== null
                    ? produk.find((item) => item.id_produk === editId)?.gambar
                        ? `/storage/${produk.find((item) => item.id_produk === editId)?.gambar}`
                        : null
                    : null,
            );
        }
    }

    function hapusProduk(item: Produk) {
        const yakin = window.confirm(
            `Apakah kamu yakin ingin menghapus produk "${item.nama_produk}"?`,
        );

        if (yakin) {
            router.delete(`/admin/produk/${item.id_produk}`, {
                onSuccess: () => {
                    toast.success('Produk berhasil dihapus.');
                },
                onError: () => {
                    toast.error('Gagal menghapus produk.');
                },
            });
        }
    }

    function resetFilter() {
        setSearch('');
        setFilterKategori('semua');
        setFilterStatus('semua');
    }

    const statistik = [
        {
            label: 'Total Produk',
            nilai: produk.length,
            keterangan: 'Seluruh produk terdaftar',
            icon: Package,
            warna: 'bg-blue-50 text-blue-700',
        },
        {
            label: 'Produk Aktif',
            nilai: totalAktif,
            keterangan: 'Produk tersedia dijual',
            icon: CheckCircle2,
            warna: 'bg-green-50 text-green-700',
        },
        {
            label: 'Produk Nonaktif',
            nilai: totalNonaktif,
            keterangan: 'Produk tidak ditampilkan',
            icon: Ban,
            warna: 'bg-gray-100 text-gray-600',
        },
        {
            label: 'Stok Menipis',
            nilai: stokMenipis,
            keterangan: 'Stok 5 unit atau kurang',
            icon: AlertTriangle,
            warna: 'bg-amber-50 text-amber-700',
        },
    ];

    return (
        <>
            <Head title="Data Produk" />

            <div className="min-h-screen space-y-6 bg-gray-50/70">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-1 flex items-center gap-2 text-sm text-gray-500">
                            <Boxes size={16} />
                            <span>Manajemen Inventaris</span>
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                            Data Produk
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Kelola informasi, harga, stok, dan ketersediaan
                            produk.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={bukaTambah}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
                    >
                        <Plus size={18} />
                        Tambah Produk
                    </button>
                </div>

                {/* Statistik */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

                {/* Form Tambah/Edit */}
                {showForm && (
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    {editId !== null
                                        ? 'Edit Produk'
                                        : 'Tambah Produk Baru'}
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Lengkapi informasi produk di bawah ini.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                                aria-label="Tutup form"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6 p-6">
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Nama Produk{' '}
                                        <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={form.nama_produk}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                nama_produk: e.target.value,
                                            })
                                        }
                                        placeholder="Contoh: APAR Powder 3 Kg"
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    />
                                    {errors.nama_produk && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.nama_produk}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Kode Produk{' '}
                                        <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={form.kode_produk}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                kode_produk: e.target.value,
                                            })
                                        }
                                        placeholder="Contoh: APAR-003"
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    />
                                    {errors.kode_produk && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.kode_produk}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Kategori Produk{' '}
                                        <span className="text-red-600">*</span>
                                    </label>
                                    <select
                                        value={form.id_kategori}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                id_kategori: e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 transition outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    >
                                        <option value="">Pilih kategori</option>
                                        {kategori.map((item) => (
                                            <option
                                                key={item.id_kategori}
                                                value={item.id_kategori}
                                            >
                                                {item.nama_kategori}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.id_kategori && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.id_kategori}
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
                                        placeholder="Masukkan harga produk"
                                        required
                                        className="w-full appearance-auto rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    />
                                    {errors.harga && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.harga}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Stok{' '}
                                        <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={form.stok}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                stok: e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full appearance-auto rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    />
                                    {errors.stok && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.stok}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Status Produk{' '}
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
                                    Deskripsi Produk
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
                                    placeholder="Tuliskan deskripsi atau informasi produk..."
                                    className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                />
                                {errors.deskripsi && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.deskripsi}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Gambar Produk
                                </label>
                                <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5">
                                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                                        <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">
                                            {previewGambar ? (
                                                <img
                                                    src={previewGambar}
                                                    alt="Preview produk"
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
                                                Format gambar JPG, JPEG, PNG,
                                                atau WEBP. Ukuran maksimal 2 MB.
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

                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={resetForm}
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
                                          : 'Simpan Produk'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Daftar Produk */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-6 py-5">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Daftar Produk
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Menampilkan {produkTersaring.length} dari{' '}
                                    {produk.length} produk.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <Package size={15} />
                                Data inventaris produk
                            </div>
                        </div>

                        {/* Pencarian dan Filter */}
                        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                            <div className="relative xl:col-span-2">
                                <Search
                                    size={18}
                                    className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama atau kode produk..."
                                    className="w-full rounded-xl border border-gray-200 py-3 pr-4 pl-10 text-sm transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                />
                            </div>

                            <select
                                value={filterKategori}
                                onChange={(e) =>
                                    setFilterKategori(e.target.value)
                                }
                                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                            >
                                <option value="semua">Semua Kategori</option>
                                {kategori.map((item) => (
                                    <option
                                        key={item.id_kategori}
                                        value={item.id_kategori}
                                    >
                                        {item.nama_kategori}
                                    </option>
                                ))}
                            </select>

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

                        {(search ||
                            filterKategori !== 'semua' ||
                            filterStatus !== 'semua') && (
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

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                                    <TableHead className="w-14 text-center">
                                        No.
                                    </TableHead>
                                    <TableHead>Produk</TableHead>
                                    <TableHead>Kode Produk</TableHead>
                                    <TableHead>Kategori</TableHead>
                                    <TableHead>Harga</TableHead>
                                    <TableHead>Stok</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-center">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {produkTersaring.length > 0 ? (
                                    produkTersaring.map((item, index) => (
                                        <TableRow
                                            key={item.id_produk}
                                            className="transition hover:bg-gray-50/70"
                                        >
                                            <TableCell className="text-center text-sm text-gray-500">
                                                {index + 1}
                                            </TableCell>

                                            <TableCell>
                                                <div className="flex min-w-[210px] items-center gap-3">
                                                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                                                        {item.gambar ? (
                                                            <img
                                                                src={`/storage/${item.gambar}`}
                                                                alt={
                                                                    item.nama_produk
                                                                }
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center text-gray-300">
                                                                <Package
                                                                    size={21}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-gray-800">
                                                            {item.nama_produk}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-gray-400">
                                                            ID #{item.id_produk}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            <TableCell className="text-sm font-medium whitespace-nowrap text-gray-600">
                                                {item.kode_produk}
                                            </TableCell>

                                            <TableCell className="text-sm whitespace-nowrap text-gray-600">
                                                {item.nama_kategori ?? '-'}
                                            </TableCell>

                                            <TableCell className="text-sm font-semibold whitespace-nowrap text-gray-800">
                                                {formatRupiah(item.harga)}
                                            </TableCell>

                                            <TableCell>
                                                <span
                                                    className={`inline-flex min-w-10 justify-center rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                                                        item.stok <= 5
                                                            ? 'bg-amber-50 text-amber-700'
                                                            : 'bg-gray-100 text-gray-700'
                                                    }`}
                                                >
                                                    {item.stok}
                                                </span>
                                            </TableCell>

                                            <TableCell>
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
                                            </TableCell>

                                            <TableCell>
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            bukaEdit(item)
                                                        }
                                                        title="Edit produk"
                                                        className="rounded-lg border border-blue-100 bg-blue-50 p-2 text-blue-700 transition hover:bg-blue-100"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            hapusProduk(item)
                                                        }
                                                        title="Hapus produk"
                                                        className="rounded-lg border border-red-100 bg-red-50 p-2 text-red-700 transition hover:bg-red-100"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="py-16 text-center"
                                        >
                                            <div className="flex flex-col items-center">
                                                <div className="mb-3 rounded-2xl bg-gray-100 p-4 text-gray-400">
                                                    <Package size={28} />
                                                </div>
                                                <p className="font-semibold text-gray-700">
                                                    Produk tidak ditemukan
                                                </p>
                                                <p className="mt-1 text-sm text-gray-400">
                                                    Coba ubah kata kunci atau
                                                    filter pencarian.
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="border-t border-gray-100 bg-gray-50/60 px-6 py-4">
                        <p className="text-xs text-gray-500">
                            Menampilkan {produkTersaring.length} produk dari
                            total {produk.length} data.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

ProdukIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

export default ProdukIndex;
