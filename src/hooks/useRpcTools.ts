import { useState } from 'react';
import { formatOutput } from '../lib/contractUtils';
import type { JsonRpcProvider } from 'ethers';

type TxLookupState = {
    hash: string;
    result: string;
};

export default function useRpcTools(provider: JsonRpcProvider | null) {
    const [rpcStatus, setRpcStatus] = useState('');
    const [txLookup, setTxLookup] = useState<TxLookupState>({
        hash: '',
        result: '',
    });

    const checkRpc = async () => {
        if (!provider) {
            setRpcStatus('RPC URL이 없습니다.');
            return;
        }
        setRpcStatus('확인 중...');
        try {
            const block = await provider.getBlockNumber();
            setRpcStatus(`연결됨. 최신 블록: ${block}`);
        } catch (error) {
            setRpcStatus(`연결 실패: ${(error as Error).message}`);
        }
    };

    const lookupTx = async () => {
        if (!provider) {
            setTxLookup((prev) => ({ ...prev, result: 'RPC URL이 필요합니다.' }));
            return;
        }
        if (!txLookup.hash.trim()) {
            setTxLookup((prev) => ({ ...prev, result: '트랜잭션 해시를 입력하세요.' }));
            return;
        }
        setTxLookup((prev) => ({ ...prev, result: '조회 중...' }));
        try {
            const receipt = await provider.getTransactionReceipt(txLookup.hash.trim());
            if (!receipt) {
                setTxLookup((prev) => ({ ...prev, result: '아직 확정되지 않았습니다.' }));
                return;
            }
            setTxLookup((prev) => ({
                ...prev,
                result: formatOutput(receipt),
            }));
        } catch (error) {
            setTxLookup((prev) => ({ ...prev, result: (error as Error).message }));
        }
    };

    return {
        rpcStatus,
        checkRpc,
        txLookup,
        setTxLookup,
        lookupTx,
    };
}
