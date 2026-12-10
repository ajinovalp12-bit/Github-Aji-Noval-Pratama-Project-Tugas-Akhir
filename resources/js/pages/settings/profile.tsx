import { Form, Head, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Auth } from '@/types';
import AdminLayout from '@/layouts/admin_layout';

type PageProps = {
    auth: Auth;
};

export default function Profile() {
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <Head title="Pengaturan Profil" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-800">
                        Pengaturan Profil
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Kelola informasi akun dan identitas pengguna Anda.
                    </p>
                </div>

                {/* Informasi Akun */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-6 py-5">
                        <h2 className="text-lg font-semibold text-gray-800">
                            Informasi Akun
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Perbarui nama dan alamat email akun Anda.
                        </p>
                    </div>

                    <div className="p-6">
                        <Form
                            {...ProfileController.update.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            className="max-w-2xl space-y-5"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">
                                            Nama Lengkap
                                        </Label>

                                        <Input
                                            id="name"
                                            name="name"
                                            defaultValue={auth.user.name}
                                            required
                                            autoComplete="name"
                                            placeholder="Masukkan nama lengkap"
                                            className="h-11 border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus-visible:ring-red-500"
                                        />

                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="email">
                                            Alamat Email
                                        </Label>

                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            defaultValue={auth.user.email}
                                            required
                                            autoComplete="username"
                                            placeholder="Masukkan alamat email"
                                            className="h-11 border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus-visible:ring-red-500"
                                        />

                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="border-t border-gray-100 pt-5">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            data-test="update-profile-button"
                                            className="bg-red-600 px-6 text-white hover:bg-red-700"
                                        >
                                            {processing
                                                ? 'Menyimpan...'
                                                : 'Simpan Perubahan'}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                </div>

                {/* Informasi Pengguna */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Informasi Pengguna
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Informasi akun yang sedang digunakan.
                    </p>

                    <div className="mt-5 flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-lg font-bold text-red-600 uppercase">
                            {auth.user.name?.charAt(0) || 'U'}
                        </div>

                        <div>
                            <p className="font-semibold text-gray-800">
                                {auth.user.name}
                            </p>
                            <p className="text-sm text-gray-500">
                                {auth.user.email}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Profile.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;
