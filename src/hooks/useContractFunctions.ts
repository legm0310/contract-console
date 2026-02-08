import { useMemo } from 'react';
import { type FunctionFragment, ethers } from 'ethers';
import { buildFunctionEntry, type ContractRecord } from '../lib/contractUtils';

export default function useContractFunctions(selectedContract: ContractRecord | undefined) {
    return useMemo(() => {
        if (!selectedContract) {
            return { functions: [], error: '' };
        }
        try {
            const iface = new ethers.Interface(selectedContract.abi);
            const functions = iface.fragments
                .filter((fragment) => fragment.type === 'function')
                .map((fragment) => buildFunctionEntry(fragment as FunctionFragment));
            return { functions, error: '' };
        } catch (error) {
            return { functions: [], error: (error as Error).message };
        }
    }, [selectedContract]);
}
