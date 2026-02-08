import { useMemo } from 'react';
import { ethers } from 'ethers';
import type { ContractRecord } from '../lib/contractUtils';

export default function useContractInstances(
    selectedContract: ContractRecord | undefined,
    provider: ethers.JsonRpcProvider | null,
    signer: ethers.Wallet | null,
) {
    const readContract = useMemo(() => {
        if (!selectedContract || !provider) {
            return null;
        }
        if (!ethers.isAddress(selectedContract.address)) {
            return null;
        }
        try {
            return new ethers.Contract(selectedContract.address, selectedContract.abi, provider);
        } catch (error) {
            return null;
        }
    }, [selectedContract, provider]);

    const writeContract = useMemo(() => {
        if (!selectedContract || !signer) {
            return null;
        }
        if (!ethers.isAddress(selectedContract.address)) {
            return null;
        }
        try {
            return new ethers.Contract(selectedContract.address, selectedContract.abi, signer);
        } catch (error) {
            return null;
        }
    }, [selectedContract, signer]);

    return { readContract, writeContract };
}
