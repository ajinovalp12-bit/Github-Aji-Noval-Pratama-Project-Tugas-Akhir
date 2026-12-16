import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

export default function Register({ passwordRules }: Props) {
    return (
        <>
            <Head title="Registrasi Customer" />

            <div className="space-y-6">
                <Form
                    {...store.form()}
                    resetOnSuccess={['password', 'password_confirmation']}
                    disableWhileProcessing
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label
                                    htmlFor="name"
                                    className="font-semibold text-slate-700"
                                >
                                    Nama Lengkap
                                </Label>

                                <Input
                                    id="name"
                                    type="text"
                                    name="name"
                                    required
                                    autoFocus
                                    autoComplete="name"
                                    placeholder="Masukkan nama lengkap"
                                    className="h-12 rounded-xl border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus-visible:border-red-500 focus-visible:ring-red-500 [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_white_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a]"
                                />

                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor="email"
                                    className="font-semibold text-slate-700"
                                >
                                    Alamat Email
                                </Label>

                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoComplete="email"
                                    placeholder="nama@email.com"
                                    className="h-12 rounded-xl border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus-visible:border-red-500 focus-visible:ring-red-500 [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_white_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a]"
                                />

                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor="phone"
                                    className="font-semibold text-slate-700"
                                >
                                    Nomor Telepon
                                </Label>

                                <Input
                                    id="phone"
                                    type="tel"
                                    name="phone"
                                    required
                                    autoComplete="tel"
                                    placeholder="Contoh: 081234567890"
                                    className="h-12 rounded-xl border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus-visible:border-red-500 focus-visible:ring-red-500 [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_white_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a]"
                                />

                                <InputError message={errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor="password"
                                    className="font-semibold text-slate-700"
                                >
                                    Password
                                </Label>

                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    autoComplete="new-password"
                                    placeholder="Masukkan password"
                                    passwordrules={passwordRules}
                                />

                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor="password_confirmation"
                                    className="font-semibold text-slate-700"
                                >
                                    Konfirmasi Password
                                </Label>

                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    required
                                    autoComplete="new-password"
                                    placeholder="Ulangi password"
                                    passwordrules={passwordRules}
                                />

                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                data-test="register-user-button"
                                className="mt-2 h-12 w-full rounded-xl bg-red-600 font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700"
                            >
                                {processing && <Spinner />}
                                {processing
                                    ? 'Memproses...'
                                    : 'Daftar Sekarang'}
                            </Button>

                            <div className="border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
                                Sudah memiliki akun?{' '}
                                <TextLink
                                    href={login()}
                                    className="font-bold text-red-600 hover:text-red-700"
                                >
                                    Login di sini
                                </TextLink>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

Register.layout = {
    title: 'Buat Akun Customer',
    description: 'Daftarkan akun untuk mulai berbelanja dan memesan layanan.',
};
