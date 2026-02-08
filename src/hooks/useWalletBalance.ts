import { useEffect, useState } from 'react';
import { ethers } from 'ethers';

export default function useWalletBalance(provider: ethers.JsonRpcProvider | null, address: string | undefined) {
    const [balance, setBalance] = useState('');
    const [error, setError] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    useEffect(() => {
        let active = true;
        if (!provider || !address) {
            setBalance('');
            setError('');
            setStatus('idle');
            return undefined;
        }

        setStatus('loading');
        setError('');

        provider
            .getBalance(address)
            .then((value) => {
                if (!active) return;
                setBalance(ethers.formatEther(value));
                setStatus('success');
            })
            .catch((err: Error) => {
                if (!active) return;
                setError(err.message);
                setStatus('error');
            });

        return () => {
            active = false;
        };
    }, [provider, address]);

    return { balance, error, status };
}
