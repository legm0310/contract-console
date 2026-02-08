import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { ethers } from 'ethers';
import { STORAGE_KEYS } from '../lib/constants';
import { createId } from '../lib/contractUtils';

export type RpcItem = {
    id: string;
    name: string;
    url: string;
};

export type KeyItem = {
    id: string;
    label: string;
    privateKey: string;
    address: string;
};

type RpcForm = {
    name: string;
    url: string;
};

type KeyForm = {
    label: string;
    privateKey: string;
};

export type ConnectionState = {
    rpcList: RpcItem[];
    selectedRpcId: string | null;
    setSelectedRpcId: (id: string | null) => void;
    newRpc: RpcForm;
    setNewRpc: Dispatch<SetStateAction<RpcForm>>;
    addRpc: () => { ok: true } | { ok: false; error: string };
    deleteRpc: (id: string) => void;
    keyList: KeyItem[];
    selectedKeyId: string | null;
    setSelectedKeyId: (id: string | null) => void;
    newKey: KeyForm;
    setNewKey: Dispatch<SetStateAction<KeyForm>>;
    addKey: () => { ok: true } | { ok: false; error: string };
    deleteKey: (id: string) => void;
    persistKey: boolean;
    setPersistKey: (value: boolean) => void;
    connection: { provider: ethers.JsonRpcProvider | null; error: string };
    signerInfo: { signer: ethers.Wallet | null; error: string };
    selectedRpc: RpcItem | undefined;
    selectedKey: KeyItem | undefined;
};

const deriveRpcName = (url: string, fallbackIndex: number) => {
    try {
        const parsed = new URL(url);
        return parsed.hostname || `RPC ${fallbackIndex}`;
    } catch (error) {
        return `RPC ${fallbackIndex}`;
    }
};

const formatWalletLabel = (address: string) => `Wallet ${address.slice(0, 6)}...${address.slice(-4)}`;

export default function useConnection(): ConnectionState {
    const [rpcList, setRpcList] = useState<RpcItem[]>([]);
    const [selectedRpcId, setSelectedRpcId] = useState<string | null>(null);
    const [newRpc, setNewRpc] = useState<RpcForm>({ name: '', url: '' });

    const [keyList, setKeyList] = useState<KeyItem[]>([]);
    const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
    const [newKey, setNewKey] = useState<KeyForm>({ label: '', privateKey: '' });

    const [persistKey, setPersistKey] = useState(false);

    useEffect(() => {
        const savedPersistKey = localStorage.getItem(STORAGE_KEYS.persistKey);
        const shouldPersist = savedPersistKey ? JSON.parse(savedPersistKey) : false;
        setPersistKey(Boolean(shouldPersist));

        const savedRpcList = localStorage.getItem(STORAGE_KEYS.rpcList);
        const savedRpcSelected = localStorage.getItem(STORAGE_KEYS.rpcSelected);
        const savedKeyList = localStorage.getItem(STORAGE_KEYS.keyList);
        const savedKeySelected = localStorage.getItem(STORAGE_KEYS.keySelected);
        const savedConnection = localStorage.getItem(STORAGE_KEYS.connection);

        let initialRpcList: RpcItem[] = [];
        if (savedRpcList) {
            try {
                const parsed = JSON.parse(savedRpcList) as RpcItem[];
                if (Array.isArray(parsed)) {
                    initialRpcList = parsed;
                }
            } catch (error) {
                initialRpcList = [];
            }
        }

        if (initialRpcList.length === 0 && savedConnection) {
            const parsed = JSON.parse(savedConnection) as { rpcUrl?: string };
            if (parsed.rpcUrl) {
                initialRpcList = [
                    {
                        id: createId(),
                        name: deriveRpcName(parsed.rpcUrl, 1),
                        url: parsed.rpcUrl,
                    },
                ];
            }
        }

        if (initialRpcList.length > 0) {
            const selected =
                savedRpcSelected && initialRpcList.some((item) => item.id === savedRpcSelected)
                    ? savedRpcSelected
                    : initialRpcList[0].id;
            setRpcList(initialRpcList);
            setSelectedRpcId(selected);
        }

        let initialKeyList: KeyItem[] = [];
        if (shouldPersist && savedKeyList) {
            try {
                const parsed = JSON.parse(savedKeyList) as KeyItem[];
                if (Array.isArray(parsed)) {
                    initialKeyList = parsed;
                }
            } catch (error) {
                initialKeyList = [];
            }
        }

        if (shouldPersist && initialKeyList.length === 0 && savedConnection) {
            const parsed = JSON.parse(savedConnection) as { privateKey?: string };
            if (parsed.privateKey) {
                try {
                    const wallet = new ethers.Wallet(parsed.privateKey);
                    initialKeyList = [
                        {
                            id: createId(),
                            label: formatWalletLabel(wallet.address),
                            privateKey: parsed.privateKey,
                            address: wallet.address,
                        },
                    ];
                } catch (error) {
                    initialKeyList = [];
                }
            }
        }

        if (initialKeyList.length > 0) {
            const selected =
                savedKeySelected && initialKeyList.some((item) => item.id === savedKeySelected)
                    ? savedKeySelected
                    : initialKeyList[0].id;
            setKeyList(initialKeyList);
            setSelectedKeyId(selected);
        }
    }, []);

    const selectedRpc = useMemo(() => rpcList.find((item) => item.id === selectedRpcId), [rpcList, selectedRpcId]);

    const selectedKey = useMemo(() => keyList.find((item) => item.id === selectedKeyId), [keyList, selectedKeyId]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.rpcList, JSON.stringify(rpcList));
        if (selectedRpcId) {
            localStorage.setItem(STORAGE_KEYS.rpcSelected, selectedRpcId);
        } else {
            localStorage.removeItem(STORAGE_KEYS.rpcSelected);
        }
    }, [rpcList, selectedRpcId]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.persistKey, JSON.stringify(persistKey));
        if (persistKey) {
            localStorage.setItem(STORAGE_KEYS.keyList, JSON.stringify(keyList));
            if (selectedKeyId) {
                localStorage.setItem(STORAGE_KEYS.keySelected, selectedKeyId);
            } else {
                localStorage.removeItem(STORAGE_KEYS.keySelected);
            }
        } else {
            localStorage.removeItem(STORAGE_KEYS.keyList);
            localStorage.removeItem(STORAGE_KEYS.keySelected);
        }

        const payload: { rpcUrl?: string; privateKey?: string } = {};
        if (selectedRpc?.url) {
            payload.rpcUrl = selectedRpc.url;
        }
        if (persistKey && selectedKey?.privateKey) {
            payload.privateKey = selectedKey.privateKey;
        }
        localStorage.setItem(STORAGE_KEYS.connection, JSON.stringify(payload));
    }, [persistKey, keyList, selectedKeyId, selectedKey, selectedRpc]);

    const connection = useMemo(() => {
        if (!selectedRpc?.url) {
            return { provider: null, error: 'RPC URL이 필요합니다.' };
        }
        try {
            const provider = new ethers.JsonRpcProvider(selectedRpc.url);
            return { provider, error: '' };
        } catch (error) {
            return { provider: null, error: 'RPC URL 형식이 올바르지 않습니다.' };
        }
    }, [selectedRpc]);

    const signerInfo = useMemo(() => {
        if (!connection.provider || !selectedKey?.privateKey) {
            return { signer: null, error: '' };
        }
        try {
            const signer = new ethers.Wallet(selectedKey.privateKey, connection.provider);
            return { signer, error: '' };
        } catch (error) {
            return { signer: null, error: 'Private Key 형식이 올바르지 않습니다.' };
        }
    }, [connection.provider, selectedKey]);

    const addRpc = () => {
        const url = newRpc.url.trim();
        if (!url) {
            return { ok: false, error: 'RPC URL을 입력하세요.' };
        }
        const name = newRpc.name.trim() || deriveRpcName(url, rpcList.length + 1);
        const created: RpcItem = {
            id: createId(),
            name,
            url,
        };
        setRpcList((prev) => [created, ...prev]);
        setSelectedRpcId(created.id);
        setNewRpc({ name: '', url: '' });
        return { ok: true as const };
    };

    const deleteRpc = (id: string) => {
        setRpcList((prev) => {
            const next = prev.filter((item) => item.id !== id);
            if (selectedRpcId === id) {
                setSelectedRpcId(next[0]?.id ?? null);
            }
            return next;
        });
    };

    const addKey = () => {
        const rawKey = newKey.privateKey.trim();
        if (!rawKey) {
            return { ok: false, error: 'Private Key를 입력하세요.' };
        }
        let wallet: ethers.Wallet;
        try {
            wallet = new ethers.Wallet(rawKey);
        } catch (error) {
            return { ok: false, error: 'Private Key 형식이 올바르지 않습니다.' };
        }
        const label = newKey.label.trim() || formatWalletLabel(wallet.address);
        const created: KeyItem = {
            id: createId(),
            label,
            privateKey: rawKey,
            address: wallet.address,
        };
        setKeyList((prev) => [created, ...prev]);
        setSelectedKeyId(created.id);
        setNewKey({ label: '', privateKey: '' });
        return { ok: true as const };
    };

    const deleteKey = (id: string) => {
        setKeyList((prev) => {
            const next = prev.filter((item) => item.id !== id);
            if (selectedKeyId === id) {
                setSelectedKeyId(next[0]?.id ?? null);
            }
            return next;
        });
    };

    return {
        rpcList,
        selectedRpcId,
        setSelectedRpcId,
        newRpc,
        setNewRpc,
        addRpc,
        deleteRpc,
        keyList,
        selectedKeyId,
        setSelectedKeyId,
        newKey,
        setNewKey,
        addKey,
        deleteKey,
        persistKey,
        setPersistKey,
        connection,
        signerInfo,
        selectedRpc,
        selectedKey,
    };
}
