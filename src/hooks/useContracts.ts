import { useEffect, useMemo, useState } from 'react';
import { ethers, type InterfaceAbi } from 'ethers';
import { STORAGE_KEYS } from '../lib/constants';
import { createId, createSampleContract, parseAbiInput, type ContractRecord } from '../lib/contractUtils';

export type ContractForm = {
    name: string;
    address: string;
    abiInput: string;
};

export default function useContracts() {
    const [contracts, setContracts] = useState<ContractRecord[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [newContract, setNewContract] = useState<ContractForm>({
        name: '',
        address: '',
        abiInput: '',
    });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editContract, setEditContract] = useState<ContractForm>({
        name: '',
        address: '',
        abiInput: '',
    });

    useEffect(() => {
        const savedContracts = localStorage.getItem(STORAGE_KEYS.contracts);
        if (savedContracts) {
            const parsed = JSON.parse(savedContracts) as ContractRecord[];
            if (Array.isArray(parsed) && parsed.length > 0) {
                setContracts(parsed);
                const savedSelected = localStorage.getItem(STORAGE_KEYS.selected);
                const found = parsed.find((item) => item.id === savedSelected);
                setSelectedId(found ? found.id : parsed[0].id);
                return;
            }
        }

        const sample = createSampleContract();
        setContracts([sample]);
        setSelectedId(sample.id);
    }, []);

    useEffect(() => {
        if (!contracts.length) {
            return;
        }
        localStorage.setItem(STORAGE_KEYS.contracts, JSON.stringify(contracts));
    }, [contracts]);

    useEffect(() => {
        if (selectedId) {
            localStorage.setItem(STORAGE_KEYS.selected, selectedId);
        }
    }, [selectedId]);

    const selectedContract = useMemo(() => contracts.find((item) => item.id === selectedId), [contracts, selectedId]);

    const addContract = () => {
        if (!newContract.name.trim()) {
            return { ok: false, error: '컨트랙트 이름을 입력하세요.' };
        }
        if (!ethers.isAddress(newContract.address)) {
            return { ok: false, error: '컨트랙트 주소가 유효하지 않습니다.' };
        }
        let abi: InterfaceAbi;
        try {
            abi = parseAbiInput(newContract.abiInput);
        } catch (error) {
            return { ok: false, error: (error as Error).message };
        }
        const created: ContractRecord = {
            id: createId(),
            name: newContract.name.trim(),
            address: newContract.address.trim(),
            abi,
            abiInput: newContract.abiInput.trim(),
        };
        setContracts((prev) => [created, ...prev]);
        setSelectedId(created.id);
        setNewContract({ name: '', address: '', abiInput: '' });
        return { ok: true as const };
    };

    const startEdit = (id: string) => {
        const target = contracts.find((item) => item.id === id);
        if (!target) {
            return;
        }
        setEditingId(id);
        setEditContract({
            name: target.name,
            address: target.address,
            abiInput: target.abiInput || JSON.stringify(target.abi, null, 2),
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditContract({ name: '', address: '', abiInput: '' });
    };

    const updateContract = () => {
        if (!editingId) {
            return { ok: false, error: '수정할 컨트랙트를 선택하세요.' };
        }
        if (!editContract.name.trim()) {
            return { ok: false, error: '컨트랙트 이름을 입력하세요.' };
        }
        if (!ethers.isAddress(editContract.address)) {
            return { ok: false, error: '컨트랙트 주소가 유효하지 않습니다.' };
        }
        let abi: InterfaceAbi;
        try {
            abi = parseAbiInput(editContract.abiInput);
        } catch (error) {
            return { ok: false, error: (error as Error).message };
        }
        setContracts((prev) =>
            prev.map((item) =>
                item.id === editingId
                    ? {
                          ...item,
                          name: editContract.name.trim(),
                          address: editContract.address.trim(),
                          abi,
                          abiInput: editContract.abiInput.trim(),
                      }
                    : item,
            ),
        );
        setEditingId(null);
        setEditContract({ name: '', address: '', abiInput: '' });
        return { ok: true as const };
    };

    const deleteContract = (id: string) => {
        const next = contracts.filter((item) => item.id !== id);
        if (next.length === 0) {
            const sample = createSampleContract();
            setContracts([sample]);
            setSelectedId(sample.id);
            setEditingId(null);
            return;
        }
        setContracts(next);
        if (selectedId === id) {
            setSelectedId(next[0].id);
        }
        if (editingId === id) {
            setEditingId(null);
            setEditContract({ name: '', address: '', abiInput: '' });
        }
    };

    return {
        contracts,
        selectedId,
        setSelectedId,
        selectedContract,
        newContract,
        setNewContract,
        addContract,
        editingId,
        editContract,
        setEditContract,
        startEdit,
        cancelEdit,
        updateContract,
        deleteContract,
    };
}
