import { useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react';
import type { ContractForm } from '../hooks/useContracts';
import type { KeyItem, RpcItem } from '../hooks/useConnection';
import type { ContractRecord } from '../lib/contractUtils';

export type SidebarProps = {
    rpcList: RpcItem[];
    selectedRpcId: string | null;
    onSelectRpc: (id: string | null) => void;
    newRpc: { name: string; url: string };
    setNewRpc: Dispatch<SetStateAction<{ name: string; url: string }>>;
    onAddRpc: () => { ok: true } | { ok: false; error: string };
    onDeleteRpc: (id: string) => void;
    rpcStatus: string;
    connectionError: string;
    onCheckRpc: () => void;
    keyList: KeyItem[];
    selectedKeyId: string | null;
    onSelectKey: (id: string | null) => void;
    newKey: { label: string; privateKey: string };
    setNewKey: Dispatch<SetStateAction<{ label: string; privateKey: string }>>;
    onAddKey: () => { ok: true } | { ok: false; error: string };
    onDeleteKey: (id: string) => void;
    persistKey: boolean;
    setPersistKey: (value: boolean) => void;
    signerError: string;
    selectedKeyAddress?: string;
    selectedKeyBalance?: string;
    balanceStatus: 'idle' | 'loading' | 'success' | 'error';
    balanceError: string;
    contracts: ContractRecord[];
    selectedId: string | null;
    onSelectContract: (id: string) => void;
    onDeleteContract: (id: string) => void;
    onEditContract: (id: string) => void;
    newContract: ContractForm;
    setNewContract: Dispatch<SetStateAction<ContractForm>>;
    onAddContract: () => { ok: true } | { ok: false; error: string };
    editingId: string | null;
    editContract: ContractForm;
    setEditContract: Dispatch<SetStateAction<ContractForm>>;
    onUpdateContract: () => { ok: true } | { ok: false; error: string };
    onCancelEdit: () => void;
};

export default function Sidebar({
    rpcList,
    selectedRpcId,
    onSelectRpc,
    newRpc,
    setNewRpc,
    onAddRpc,
    onDeleteRpc,
    rpcStatus,
    connectionError,
    onCheckRpc,
    keyList,
    selectedKeyId,
    onSelectKey,
    newKey,
    setNewKey,
    onAddKey,
    onDeleteKey,
    persistKey,
    setPersistKey,
    signerError,
    selectedKeyAddress,
    selectedKeyBalance,
    balanceStatus,
    balanceError,
    contracts,
    selectedId,
    onSelectContract,
    onDeleteContract,
    onEditContract,
    newContract,
    setNewContract,
    onAddContract,
    editingId,
    editContract,
    setEditContract,
    onUpdateContract,
    onCancelEdit,
}: SidebarProps) {
    const [rpcFormError, setRpcFormError] = useState('');
    const [keyFormError, setKeyFormError] = useState('');
    const [contractFormError, setContractFormError] = useState('');
    const [editFormError, setEditFormError] = useState('');

    const handleAddRpc = () => {
        const result = onAddRpc();
        if (!result.ok) {
            setRpcFormError(result.error);
            return;
        }
        setRpcFormError('');
    };

    const handleAddKey = () => {
        const result = onAddKey();
        if (!result.ok) {
            setKeyFormError(result.error);
            return;
        }
        setKeyFormError('');
    };

    const handleAddContract = () => {
        const result = onAddContract();
        if (!result.ok) {
            setContractFormError(result.error);
            return;
        }
        setContractFormError('');
    };

    const handleUpdateContract = () => {
        const result = onUpdateContract();
        if (!result.ok) {
            setEditFormError(result.error);
            return;
        }
        setEditFormError('');
    };

    const handleCancelEdit = () => {
        setEditFormError('');
        onCancelEdit();
    };

    const handleAbiFile = (
        event: ChangeEvent<HTMLInputElement>,
        setter: Dispatch<SetStateAction<ContractForm>>,
        setError: Dispatch<SetStateAction<string>>,
    ) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const text = String(reader.result ?? '');
            setter((prev) => ({ ...prev, abiInput: text }));
            setError('');
        };
        reader.onerror = () => {
            setError('ABI 파일을 읽지 못했습니다.');
        };
        reader.readAsText(file);
        event.target.value = '';
    };

    return (
        <section className="glass panel-grid rounded-3xl p-6 shadow-soft">
            <div className="grid gap-6">
                <div className="rounded-2xl border border-ink-200 bg-white/70 p-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-ink-900">RPC 연결</h2>
                        <button
                            className="rounded-full bg-ink-900 px-4 py-2 text-sm text-white"
                            onClick={onCheckRpc}
                            type="button"
                        >
                            RPC 상태 확인
                        </button>
                    </div>
                    <div className="mt-4 grid gap-3">
                        <label className="text-sm text-ink-600">
                            RPC 선택
                            <select
                                className="mt-2 w-full rounded-2xl border border-ink-200 bg-white px-3 py-2 text-sm"
                                value={selectedRpcId ?? ''}
                                onChange={(event) => onSelectRpc(event.target.value ? event.target.value : null)}
                            >
                                <option value="">선택하세요</option>
                                {rpcList.map((rpc) => (
                                    <option key={rpc.id} value={rpc.id}>
                                        {rpc.name} · {rpc.url}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <div className="grid gap-2">
                            <label className="text-xs text-ink-500">새 RPC 이름</label>
                            <input
                                className="w-full rounded-2xl border border-ink-200 bg-white px-3 py-2 text-sm"
                                placeholder="My RPC"
                                value={newRpc.name}
                                onChange={(event) => setNewRpc((prev) => ({ ...prev, name: event.target.value }))}
                            />
                            <label className="text-xs text-ink-500">RPC URL</label>
                            <input
                                className="w-full rounded-2xl border border-ink-200 bg-white px-3 py-2 text-sm"
                                placeholder="https://..."
                                value={newRpc.url}
                                onChange={(event) => setNewRpc((prev) => ({ ...prev, url: event.target.value }))}
                            />
                            <button
                                className="rounded-2xl bg-ink-900 px-4 py-2 text-sm text-white"
                                onClick={handleAddRpc}
                                type="button"
                            >
                                RPC 추가
                            </button>
                            {rpcFormError ? (
                                <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
                                    {rpcFormError}
                                </p>
                            ) : null}
                        </div>
                        {connectionError ? (
                            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">{connectionError}</p>
                        ) : null}
                        {rpcStatus ? (
                            <p className="rounded-xl bg-mint-100 px-3 py-2 text-xs text-ink-700">{rpcStatus}</p>
                        ) : null}
                    </div>
                </div>

                <div className="rounded-2xl border border-ink-200 bg-white/70 p-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-ink-900">Accounts</h2>
                        <label className="flex items-center gap-2 text-xs text-ink-600">
                            <input
                                type="checkbox"
                                checked={persistKey}
                                onChange={(event) => setPersistKey(event.target.checked)}
                            />
                            브라우저에 저장
                            <br />
                            (개발용 - 운영키 저장 시 주의)
                        </label>
                    </div>
                    <div className="mt-4 grid gap-3">
                        <label className="text-sm text-ink-600">
                            Account 선택
                            <select
                                className="mt-2 w-full rounded-2xl border border-ink-200 bg-white px-3 py-2 text-sm"
                                value={selectedKeyId ?? ''}
                                onChange={(event) => onSelectKey(event.target.value ? event.target.value : null)}
                            >
                                <option value="">선택하세요</option>
                                {keyList.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.label} · {item.address}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <div className="grid gap-2">
                            <label className="text-xs text-ink-500">새 Account 라벨</label>
                            <input
                                className="w-full rounded-2xl border border-ink-200 bg-white px-3 py-2 text-sm"
                                placeholder="Dev Wallet"
                                value={newKey.label}
                                onChange={(event) => setNewKey((prev) => ({ ...prev, label: event.target.value }))}
                            />
                            <label className="text-xs text-ink-500">Account Private Key</label>
                            <input
                                className="w-full rounded-2xl border border-ink-200 bg-white px-3 py-2 text-sm"
                                placeholder="0x..."
                                type="password"
                                value={newKey.privateKey}
                                onChange={(event) =>
                                    setNewKey((prev) => ({
                                        ...prev,
                                        privateKey: event.target.value,
                                    }))
                                }
                            />
                            <button
                                className="rounded-2xl bg-ink-900 px-4 py-2 text-sm text-white"
                                onClick={handleAddKey}
                                type="button"
                            >
                                키 추가
                            </button>
                            {keyFormError ? (
                                <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
                                    {keyFormError}
                                </p>
                            ) : null}
                        </div>
                        {signerError ? (
                            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">{signerError}</p>
                        ) : null}
                        <div className="rounded-2xl bg-ink-50 px-3 py-3 text-xs text-ink-700">
                            <p className="font-semibold text-ink-900">선택된 지갑</p>
                            <p className="code mt-1 break-all">{selectedKeyAddress || '선택된 지갑이 없습니다.'}</p>
                            <p className="mt-2 text-ink-600">잔액</p>
                            <p className="code">
                                {!selectedKeyAddress
                                    ? '-'
                                    : balanceStatus === 'loading'
                                      ? '조회 중...'
                                      : selectedKeyBalance
                                        ? `${selectedKeyBalance} ETH`
                                        : '0 ETH'}
                            </p>
                            {balanceStatus === 'error' ? (
                                <p className="mt-1 text-xs text-amber-700">{balanceError}</p>
                            ) : null}
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-ink-200 bg-white/70 p-4">
                    <h2 className="text-lg font-semibold text-ink-900">컨트랙트 목록</h2>
                    <div className="mt-4 grid gap-3">
                        {contracts.map((contract) => (
                            <div
                                key={contract.id}
                                className={`rounded-2xl border px-4 py-3 transition ${
                                    selectedId === contract.id
                                        ? 'border-ink-900 bg-white'
                                        : 'border-ink-200 bg-white/70'
                                }`}
                            >
                                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                    <div className="flex-1 min-w-[6rem]">
                                        <p className="text-sm font-semibold text-ink-900">{contract.name}</p>
                                        <p className="code break-all text-xs text-ink-500">{contract.address}</p>
                                    </div>
                                    <div className="flex flex-col justify-end gap-2 md:ml-auto md:w-auto">
                                        <button
                                            className="rounded-full border border-ink-200 px-3 py-1 text-xs"
                                            onClick={() => onSelectContract(contract.id)}
                                            type="button"
                                        >
                                            선택
                                        </button>
                                        <button
                                            className="rounded-full border border-ink-200 px-3 py-1 text-xs"
                                            onClick={() => onEditContract(contract.id)}
                                            type="button"
                                        >
                                            편집
                                        </button>
                                        <button
                                            className="rounded-full border border-ink-200 px-3 py-1 text-xs"
                                            onClick={() => onDeleteContract(contract.id)}
                                            type="button"
                                        >
                                            삭제
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {editingId ? (
                    <div className="rounded-2xl border border-ink-200 bg-white/70 p-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-ink-900">컨트랙트 수정</h2>
                            <button
                                className="rounded-full border border-ink-200 px-3 py-1 text-xs"
                                onClick={handleCancelEdit}
                                type="button"
                            >
                                수정 취소
                            </button>
                        </div>
                        <div className="mt-4 grid gap-4">
                            <label className="text-sm text-ink-600">
                                이름
                                <input
                                    className="mt-2 w-full rounded-2xl border border-ink-200 bg-white px-4 py-3 text-sm"
                                    placeholder="My Contract"
                                    value={editContract.name}
                                    onChange={(event) =>
                                        setEditContract((prev) => ({
                                            ...prev,
                                            name: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                            <label className="text-sm text-ink-600">
                                컨트랙트 주소
                                <input
                                    className="mt-2 w-full rounded-2xl border border-ink-200 bg-white px-4 py-3 text-sm"
                                    placeholder="0x..."
                                    value={editContract.address}
                                    onChange={(event) =>
                                        setEditContract((prev) => ({
                                            ...prev,
                                            address: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                            <label className="text-sm text-ink-600">
                                ABI (JSON)
                                <textarea
                                    className="mt-2 min-h-[140px] w-full rounded-2xl border border-ink-200 bg-white px-4 py-3 text-sm"
                                    placeholder='["function name() view returns (string)"]'
                                    value={editContract.abiInput}
                                    onChange={(event) =>
                                        setEditContract((prev) => ({
                                            ...prev,
                                            abiInput: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                            <label className="text-xs text-ink-500">
                                ABI 파일 업로드 (JSON)
                                <input
                                    className="mt-2 w-full rounded-2xl border border-ink-200 bg-white px-3 py-2 text-xs"
                                    type="file"
                                    accept="application/json,.json"
                                    onChange={(event) => handleAbiFile(event, setEditContract, setEditFormError)}
                                />
                            </label>
                            {editFormError ? (
                                <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
                                    {editFormError}
                                </p>
                            ) : null}
                            <button
                                className="rounded-2xl bg-accent-500 px-4 py-3 text-sm font-semibold text-white"
                                onClick={handleUpdateContract}
                                type="button"
                            >
                                컨트랙트 수정 저장
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-ink-200 bg-white/70 p-4">
                        <h2 className="text-lg font-semibold text-ink-900">새 컨트랙트 추가</h2>
                        <div className="mt-4 grid gap-4">
                            <label className="text-sm text-ink-600">
                                이름
                                <input
                                    className="mt-2 w-full rounded-2xl border border-ink-200 bg-white px-4 py-3 text-sm"
                                    placeholder="My Contract"
                                    value={newContract.name}
                                    onChange={(event) =>
                                        setNewContract((prev) => ({
                                            ...prev,
                                            name: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                            <label className="text-sm text-ink-600">
                                컨트랙트 주소
                                <input
                                    className="mt-2 w-full rounded-2xl border border-ink-200 bg-white px-4 py-3 text-sm"
                                    placeholder="0x..."
                                    value={newContract.address}
                                    onChange={(event) =>
                                        setNewContract((prev) => ({
                                            ...prev,
                                            address: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                            <label className="text-sm text-ink-600">
                                ABI (JSON)
                                <textarea
                                    className="mt-2 min-h-[140px] w-full rounded-2xl border border-ink-200 bg-white px-4 py-3 text-sm"
                                    placeholder='["function name() view returns (string)"]'
                                    value={newContract.abiInput}
                                    onChange={(event) =>
                                        setNewContract((prev) => ({
                                            ...prev,
                                            abiInput: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                            <label className="text-xs text-ink-500">
                                ABI 파일 업로드 (JSON)
                                <input
                                    className="mt-2 w-full rounded-2xl border border-ink-200 bg-white px-3 py-2 text-xs"
                                    type="file"
                                    accept="application/json,.json"
                                    onChange={(event) => handleAbiFile(event, setNewContract, setContractFormError)}
                                />
                            </label>
                            {contractFormError ? (
                                <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
                                    {contractFormError}
                                </p>
                            ) : null}
                            <button
                                className="rounded-2xl bg-accent-500 px-4 py-3 text-sm font-semibold text-white"
                                onClick={handleAddContract}
                                type="button"
                            >
                                컨트랙트 추가
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
