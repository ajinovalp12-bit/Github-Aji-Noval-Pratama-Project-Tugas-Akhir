import { Head, router, useForm } from '@inertiajs/react';
import { FormEvent, useMemo, useState } from 'react';
import AdminLayout from '@/layouts/admin_layout';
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
    FolderOpen,
    Pencil,
    Trash2,
    X,
    Save,
    Layers3,
    Tag,
} from 'lucide-react';

interface Kategori {
    id_kategori: number;
    nama_kategori: string;
    deskripsi: string | null;
}

interface Props {
    kategori: Kategori[];
}

function KategoriIndex({ kategori }: Props) {
    const [editing, setEditing] = useState<Kategori | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');

    const { data, setData, post, put, processing, errors, reset } = useForm({
        nama_kategori: '',
        deskripsi: '',
    });

    const filteredKategori = useMemo(() => {
        return kategori.filter((item) =>
            item.nama_kategori.toLowerCase().includes(search.toLowerCase()),
        );
    }, [kategori, search]);

    function bukaTambah() {
        setEditing(null);
        reset();
        setShowForm(true);
    }

    function bukaEdit(item: Kategori) {
        setEditing(item);
        setData({
            nama_kategori: item.nama_kategori,
            deskripsi: item.deskripsi ?? '',
        });
        setShowForm(true);
    }

    function tutupForm() {
        setShowForm(false);
        setEditing(null);
        reset();
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (editing) {
            put(`/admin/kategori/${editing.id_kategori}`, {
                onSuccess: () => tutupForm(),
            });
        } else {
            post('/admin/kategori', {
                onSuccess: () => tutupForm(),
            });
        }
    }

    function hapusKategori(item: Kategori) {
        const yakin = window.confirm(
            `Apakah kamu yakin ingin menghapus kategori "${item.nama_kategori}"?`,
        );

        if (yakin) {
            router.delete(`/admin/kategori/${item.id_kategori}`);
        }
    }

    return (
        <>
            <Head title="Kategori Produk" />

            <div className="min-h-screen space-y-7 bg-gray-50/70">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <span className="h-1.5 w-7 rounded-full bg-red-600" />
                            <span className="text-xs font-bold tracking-[0.18em] text-red-600 uppercase">
                                Manajemen Produk
                            </span>
                        </div>

                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            Kategori Produk
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Kelola dan atur kategori produk CV Cahaya Indo
                            Proteksi.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={bukaTambah}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 hover:shadow-md"
                    >
                        <Plus size={18} />
                        Tambah Kategori
                    </button>
                </div>

                {/* Ringkasan */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <Layers3 size={23} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">
                                Total Kategori
                            </p>
                            <h3 className="mt-1 text-2xl font-bold text-gray-900">
                                {kategori.length.toLocaleString('id-ID')}
                            </h3>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Tag size={23} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">
                                Hasil Pencarian
                            </p>
                            <h3 className="mt-1 text-2xl font-bold text-gray-900">
                                {filteredKategori.length.toLocaleString(
                                    'id-ID',
                                )}
                            </h3>
                        </div>
                    </div>
                </div>

                {/* Form Tambah / Edit */}
                {showForm && (
                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
                            <div>
                                <h3 className="font-bold text-gray-900">
                                    {editing
                                        ? 'Edit Kategori'
                                        : 'Tambah Kategori Baru'}
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    Lengkapi informasi kategori produk.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={tutupForm}
                                disabled={processing}
                                aria-label="Tutup formulir"
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5 p-5 sm:p-6"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Nama Kategori
                                </label>
                                <input
                                    type="text"
                                    value={data.nama_kategori}
                                    onChange={(e) =>
                                        setData('nama_kategori', e.target.value)
                                    }
                                    placeholder="Contoh: APAR"
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                                />
                                {errors.nama_kategori && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {errors.nama_kategori}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Deskripsi
                                </label>
                                <textarea
                                    value={data.deskripsi}
                                    onChange={(e) =>
                                        setData('deskripsi', e.target.value)
                                    }
                                    rows={3}
                                    placeholder="Masukkan deskripsi kategori..."
                                    className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                                />
                                {errors.deskripsi && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {errors.deskripsi}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={tutupForm}
                                    disabled={processing}
                                    className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
                                >
                                    <Save size={17} />
                                    {processing
                                        ? 'Menyimpan...'
                                        : editing
                                          ? 'Simpan Perubahan'
                                          : 'Simpan Kategori'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Daftar Kategori */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-6">
                        <div>
                            <h3 className="font-bold text-gray-900">
                                Daftar Kategori
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Menampilkan {filteredKategori.length} dari{' '}
                                {kategori.length} kategori.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                size={18}
                                className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama kategori..."
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pr-4 pl-10 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-500/10"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                                    <TableHead className="w-16 px-5 text-xs font-bold tracking-wider text-gray-500 uppercase">
                                        No.
                                    </TableHead>
                                    <TableHead className="text-xs font-bold tracking-wider text-gray-500 uppercase">
                                        Nama Kategori
                                    </TableHead>
                                    <TableHead className="text-xs font-bold tracking-wider text-gray-500 uppercase">
                                        Deskripsi
                                    </TableHead>
                                    <TableHead className="px-5 text-right text-xs font-bold tracking-wider text-gray-500 uppercase">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {filteredKategori.length > 0 ? (
                                    filteredKategori.map((item, index) => (
                                        <TableRow
                                            key={item.id_kategori}
                                            className="transition hover:bg-red-50/30"
                                        >
                                            <TableCell className="px-5 text-sm text-gray-400">
                                                {index + 1}
                                            </TableCell>

                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                                                        <FolderOpen size={18} />
                                                    </div>
                                                    <span className="text-sm font-semibold text-gray-800">
                                                        {item.nama_kategori}
                                                    </span>
                                                </div>
                                            </TableCell>

                                            <TableCell className="max-w-md text-sm text-gray-500">
                                                {item.deskripsi || '-'}
                                            </TableCell>

                                            <TableCell className="px-5">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            bukaEdit(item)
                                                        }
                                                        aria-label={`Edit ${item.nama_kategori}`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                                    >
                                                        <Pencil size={14} />
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            hapusKategori(item)
                                                        }
                                                        aria-label={`Hapus ${item.nama_kategori}`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                                    >
                                                        <Trash2 size={14} />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={4}
                                            className="py-14 text-center"
                                        >
                                            <div className="flex flex-col items-center">
                                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                                                    <FolderOpen size={22} />
                                                </div>
                                                <p className="font-semibold text-gray-700">
                                                    {search
                                                        ? 'Kategori tidak ditemukan'
                                                        : 'Belum ada kategori'}
                                                </p>
                                                <p className="mt-1 text-sm text-gray-400">
                                                    {search
                                                        ? 'Coba gunakan kata kunci pencarian lain.'
                                                        : 'Tambahkan kategori untuk mulai mengelola produk.'}
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </>
    );
}

KategoriIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

export default KategoriIndex;
