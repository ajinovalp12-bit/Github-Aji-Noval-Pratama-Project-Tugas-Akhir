
import { Form, Head } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    return (
        <>
            <Head title="Konfirmasi Password" />

            <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                    <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                        <ShieldCheck size={28} />
                    </div>

                    <p className="text-sm leading-6 text-slate-500">
                        Untuk menjaga keamanan akun, silakan masukkan password
                        Anda sebelum melanjutkan ke halaman ini.
                    </p>
                </div>

                <Form
                    {...store.form()}
                    resetOnSuccess={['password']}
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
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
                                    placeholder="Masukkan password Anda"
                                    autoComplete="current-password"
                                    autoFocus
                                />

                                <InputError message={errors.password} />
                            </div>

                            <Button
                                type="submit"
                                className="h-12 w-full rounded-xl bg-red-600 font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700"
                                disabled={processing}
                                data-test="confirm-password-button"
                            >
                                {processing && <Spinner />}
                                {processing
                                    ? 'Memverifikasi...'
                                    : 'Konfirmasi Password'}
                            </Button>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

ConfirmPassword.layout = {
    title: 'Konfirmasi Password',
    description: 'Verifikasi keamanan akun Anda sebelum melanjutkan.',
};
