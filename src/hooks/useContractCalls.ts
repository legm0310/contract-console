import { useState } from 'react';
import { ethers } from 'ethers';
import { formatOutput, parseInputValue, type FunctionEntry } from '../lib/contractUtils';

type CallInputState = Record<string, Record<string, string>>;

type CallState = Record<
    string,
    {
        status?: string;
        output?: string;
        error?: string;
        txHash?: string;
        receipt?: string;
    }
>;

type UseContractCallsOptions = {
    readContract: ethers.Contract | null;
    writeContract: ethers.Contract | null;
    provider: ethers.JsonRpcProvider | null;
    rpcError: string;
    signerError: string;
};

export default function useContractCalls({
    readContract,
    writeContract,
    provider,
    rpcError,
    signerError,
}: UseContractCallsOptions) {
    const [callInputs, setCallInputs] = useState<CallInputState>({});
    const [callState, setCallState] = useState<CallState>({});

    const updateCallInput = (signature: string, index: number, value: string) => {
        const key = String(index);
        setCallInputs((prev) => ({
            ...prev,
            [signature]: {
                ...prev[signature],
                [key]: value,
            },
        }));
    };

    const updatePayableInput = (signature: string, value: string) => {
        setCallInputs((prev) => ({
            ...prev,
            [signature]: {
                ...prev[signature],
                value,
            },
        }));
    };

    const handleRead = async (fn: FunctionEntry) => {
        if (!readContract) {
            setCallState((prev) => ({
                ...prev,
                [fn.signature]: {
                    status: 'error',
                    error: rpcError || 'RPC 연결이 필요합니다.',
                },
            }));
            return;
        }
        setCallState((prev) => ({
            ...prev,
            [fn.signature]: { status: 'loading' },
        }));
        try {
            const args = fn.inputs.map((input, index) =>
                parseInputValue(input.type, callInputs[fn.signature]?.[String(index)] ?? ''),
            );
            const result = await readContract[fn.signature](...args);
            setCallState((prev) => ({
                ...prev,
                [fn.signature]: {
                    status: 'success',
                    output: formatOutput(result),
                },
            }));
        } catch (error) {
            setCallState((prev) => ({
                ...prev,
                [fn.signature]: {
                    status: 'error',
                    error: (error as Error).message,
                },
            }));
        }
    };

    const handleWrite = async (fn: FunctionEntry) => {
        if (!writeContract) {
            setCallState((prev) => ({
                ...prev,
                [fn.signature]: {
                    status: 'error',
                    error: signerError || 'Private Key가 없어서 트랜잭션을 보낼 수 없습니다.',
                },
            }));
            return;
        }
        setCallState((prev) => ({
            ...prev,
            [fn.signature]: { status: 'loading' },
        }));
        try {
            const args = fn.inputs.map((input, index) =>
                parseInputValue(input.type, callInputs[fn.signature]?.[String(index)] ?? ''),
            );
            const overrides: { value?: bigint } = {};
            if (fn.stateMutability === 'payable') {
                const rawValue = callInputs[fn.signature]?.value ?? '';
                if (rawValue) {
                    overrides.value = ethers.parseEther(rawValue);
                }
            }
            const tx = await writeContract[fn.signature](...args, overrides);
            setCallState((prev) => ({
                ...prev,
                [fn.signature]: {
                    status: 'pending',
                    txHash: tx.hash,
                },
            }));
        } catch (error) {
            setCallState((prev) => ({
                ...prev,
                [fn.signature]: {
                    status: 'error',
                    error: (error as Error).message,
                },
            }));
        }
    };

    const handleWaitTx = async (signature: string) => {
        if (!provider) {
            return;
        }
        const hash = callState[signature]?.txHash;
        if (!hash) {
            return;
        }
        setCallState((prev) => ({
            ...prev,
            [signature]: { ...prev[signature], status: 'confirming' },
        }));
        try {
            const receipt = await provider.waitForTransaction(hash);
            setCallState((prev) => ({
                ...prev,
                [signature]: {
                    ...prev[signature],
                    status: 'confirmed',
                    receipt: formatOutput(receipt),
                },
            }));
        } catch (error) {
            setCallState((prev) => ({
                ...prev,
                [signature]: {
                    ...prev[signature],
                    status: 'error',
                    error: (error as Error).message,
                },
            }));
        }
    };

    return {
        callInputs,
        callState,
        updateCallInput,
        updatePayableInput,
        handleRead,
        handleWrite,
        handleWaitTx,
    };
}
