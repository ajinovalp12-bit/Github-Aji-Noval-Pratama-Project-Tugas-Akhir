import { Form } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <div className="space-y-6">
            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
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
                                autoFocus
                                tabIndex={1}
                                autoComplete="email"
                                placeholder="nama@email.com"
                                className="h-12 rounded-xl border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus-visible:border-red-500 focus-visible:ring-red-500 [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_white_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a]"
                            />

                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label
                                    htmlFor="password"
                                    className="font-semibold text-slate-700"
                                >
                                    Password
                                </Label>

                                {canResetPassword && (
                                    <TextLink
                                        href={request()}
                                        className="text-sm font-semibold text-red-600 hover:text-red-700"
                                        tabIndex={5}
                                    >
                                        Lupa Password?
                                    </TextLink>
                                )}
                            </div>

                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                placeholder="Masukkan password"
                            />

                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center gap-3">
                            <Checkbox
                                id="remember"
                                name="remember"
                                tabIndex={3}
                            />

                            <Label
                                htmlFor="remember"
                                className="cursor-pointer text-sm font-normal text-slate-600"
                            >
                                Ingat saya
                            </Label>
                        </div>

                        <Button
                            type="submit"
                            disabled={processing}
                            tabIndex={4}
                            data-test="login-button"
                            className="mt-2 h-12 w-full rounded-xl bg-red-600 font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700"
                        >
                            {processing && <Spinner />}
                            {processing ? 'Memproses...' : 'Masuk Sekarang'}
                        </Button>

                        <div className="border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
                            Belum memiliki akun?{' '}
                            <TextLink
                                href={register()}
                                tabIndex={6}
                                className="font-bold text-red-600 hover:text-red-700"
                            >
                                Daftar Sekarang
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-center text-sm font-medium text-green-700">
                    {status}
                </div>
            )}
        </div>
    );
}

Login.layout = {
    title: 'Selamat Datang!',
    description:
        'Masuk ke akun Anda untuk melanjutkan aktivitas di CV Cahaya Indo Proteksi.',
};
