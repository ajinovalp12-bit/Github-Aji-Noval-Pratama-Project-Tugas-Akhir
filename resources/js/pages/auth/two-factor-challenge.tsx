import { Form, Head, setLayoutProps } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useMemo, useState } from 'react';
import { ShieldCheck, KeyRound } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import { store } from '@/routes/two-factor/login';

export default function TwoFactorChallenge() {
    const [showRecoveryInput, setShowRecoveryInput] = useState(false);
    const [code, setCode] = useState('');

    const authConfigContent = useMemo(() => {
        if (showRecoveryInput) {
            return {
                title: 'Kode Pemulihan',
                description:
                    'Masukkan salah satu kode pemulihan yang telah Anda simpan untuk mengakses kembali akun.',
                toggleText: 'Gunakan kode autentikasi',
            };
        }

        return {
            title: 'Verifikasi Dua Langkah',
            description:
                'Masukkan kode autentikasi dari aplikasi authenticator Anda untuk melanjutkan.',
            toggleText: 'Gunakan kode pemulihan',
        };
    }, [showRecoveryInput]);

    setLayoutProps({
        title: authConfigContent.title,
        description: authConfigContent.description,
    });

    const toggleRecoveryMode = (clearErrors: () => void) => {
        setShowRecoveryInput(!showRecoveryInput);
        clearErrors();
        setCode('');
    };

    return (
        <>
            <Head title="Verifikasi Dua Langkah" />

            <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                    <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                        {showRecoveryInput ? (
                            <KeyRound size={28} />
                        ) : (
                            <ShieldCheck size={28} />
                        )}
                    </div>

                    <p className="text-sm leading-6 text-slate-500">
                        {showRecoveryInput
                            ? 'Kode pemulihan digunakan untuk memastikan bahwa Anda adalah pemilik akun.'
                            : 'Verifikasi identitas Anda untuk menjaga keamanan akun CV Cahaya Indo Proteksi.'}
                    </p>
                </div>

                <Form
                    {...store.form()}
                    className="flex flex-col gap-5"
                    resetOnError
                    resetOnSuccess={!showRecoveryInput}
                >
                    {({ errors, processing, clearErrors }) => (
                        <>
                            {showRecoveryInput ? (
                                <div className="grid gap-2">
                                    <label
                                        htmlFor="recovery_code"
                                        className="text-sm font-semibold text-slate-700"
                                    >
                                        Kode Pemulihan
                                    </label>

                                    <Input
                                        id="recovery_code"
                                        name="recovery_code"
                                        type="text"
                                        placeholder="Masukkan kode pemulihan"
                                        autoFocus
                                        required
                                        className="h-12 rounded-xl border-slate-200 bg-slate-50 px-4 focus-visible:border-red-500 focus-visible:ring-red-500"
                                    />

                                    <InputError
                                        message={errors.recovery_code}
                                    />
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-4">
                                    <p className="text-sm font-semibold text-slate-700">
                                        Kode Autentikasi
                                    </p>

                                    <InputOTP
                                        name="code"
                                        maxLength={OTP_MAX_LENGTH}
                                        value={code}
                                        onChange={(value) => setCode(value)}
                                        disabled={processing}
                                        pattern={REGEXP_ONLY_DIGITS}
                                        autoFocus
                                    >
                                        <InputOTPGroup>
                                            {Array.from(
                                                { length: OTP_MAX_LENGTH },
                                                (_, index) => (
                                                    <InputOTPSlot
                                                        key={index}
                                                        index={index}
                                                    />
                                                ),
                                            )}
                                        </InputOTPGroup>
                                    </InputOTP>

                                    <InputError message={errors.code} />
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="h-12 w-full rounded-xl bg-red-600 font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700"
                                disabled={processing}
                            >
                                {processing
                                    ? 'Memverifikasi...'
                                    : 'Verifikasi dan Lanjutkan'}
                            </Button>

                            <div className="border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
                                {showRecoveryInput
                                    ? 'Memiliki akses ke aplikasi authenticator?'
                                    : 'Tidak dapat mengakses aplikasi authenticator?'}
                                <button
                                    type="button"
                                    className="mt-2 block w-full cursor-pointer font-bold text-red-600 transition hover:text-red-700"
                                    onClick={() =>
                                        toggleRecoveryMode(clearErrors)
                                    }
                                >
                                    {authConfigContent.toggleText}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}
