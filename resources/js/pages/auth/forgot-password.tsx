
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle, Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa Password" />

            <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                    <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                        <Mail size={27} />
                    </div>

                    <p className="text-sm leading-6 text-slate-500">
                        Masukkan alamat email yang terdaftar. Kami akan mengirimkan
                        tautan untuk mengatur ulang password Anda.
                    </p>
                </div>

                {status && (
                    <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-center text-sm font-medium text-green-700">
                        {status}
                    </div>
                )}

                <Form {...email.form()} className="flex flex-col gap-5">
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
                                    autoComplete="email"
                                    autoFocus
                                    placeholder="nama@email.com"
                                    className="h-12 rounded-xl border-slate-200 bg-slate-50 px-4 focus-visible:border-red-500 focus-visible:ring-red-500"
                                />

                                <InputError message={errors.email} />
                            </div>

                            <Button
                                type="submit"
                                className="h-12 w-full rounded-xl bg-red-600 font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700"
                                disabled={processing}
                                data-test="email-password-reset-link-button"
                            >
                                {processing && (
                                    <LoaderCircle className="size-4 animate-spin" />
                                )}
                                {processing
                                    ? 'Mengirim...'
                                    : 'Kirim Link Reset Password'}
                            </Button>
                        </>
                    )}
                </Form>

                <div className="border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
                    Ingat password Anda?{' '}
                    <TextLink
                        href={login()}
                        className="font-bold text-red-600 hover:text-red-700"
                    >
                        Kembali ke Login
                    </TextLink>
                </div>
            </div>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Lupa Password?',
    description: 'Pulihkan akses akun Anda dengan mudah dan aman.',
};
