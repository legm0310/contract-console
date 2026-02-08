import type { Dispatch, SetStateAction } from 'react';
import type { FunctionEntry } from '../lib/contractUtils';

type TxLookupState = {
    hash: string;
    result: string;
};

export type ContractPanelProps = {
    selectedContract?: { name: string; address: string };
    search: string;
    setSearch: (value: string) => void;
    functionError: string;
    activeTab: 'read' | 'write' | 'tx';
    setActiveTab: (value: 'read' | 'write' | 'tx') => void;
    readFunctions: FunctionEntry[];
    writeFunctions: FunctionEntry[];
    callInputs: Record<string, Record<string, string>>;
    callState: Record<
        string,
        {
            status?: string;
            output?: string;
            error?: string;
            txHash?: string;
            receipt?: string;
        }
    >;
    onRead: (fn: FunctionEntry) => void;
    onWrite: (fn: FunctionEntry) => void;
    onWaitTx: (signature: string) => void;
    updateCallInput: (signature: string, index: number, value: string) => void;
    updatePayableInput: (signature: string, value: string) => void;
    txLookup: TxLookupState;
    setTxLookup: Dispatch<SetStateAction<TxLookupState>>;
    onLookupTx: () => void;
};

export default function ContractPanel({
    selectedContract,
    search,
    setSearch,
    functionError,
    activeTab,
    setActiveTab,
    readFunctions,
    writeFunctions,
    callInputs,
    callState,
    onRead,
    onWrite,
    onWaitTx,
    updateCallInput,
    updatePayableInput,
    txLookup,
    setTxLookup,
    onLookupTx,
}: ContractPanelProps) {
    return (
        <section className="glass rounded-3xl p-6 shadow-soft">
            <div className="flex flex-col gap-3 border-b border-ink-200 pb-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-ink-900">
                        {selectedContract ? selectedContract.name : '컨트랙트 선택'}
                    </h2>
                    <p className="code text-xs text-ink-500">{selectedContract?.address}</p>
                </div>
                <input
                    className="w-full rounded-full border border-ink-200 bg-white px-4 py-2 text-sm md:w-64"
                    placeholder="메서드 검색"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            </div>

            {functionError ? (
                <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
                    ABI 파싱 오류: {functionError}
                </p>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-2">
                <button
                    className={`rounded-full px-4 py-2 text-sm ${
                        activeTab === 'read' ? 'bg-ink-900 text-white' : 'border border-ink-200 text-ink-600'
                    }`}
                    onClick={() => setActiveTab('read')}
                    type="button"
                >
                    읽기 메서드
                </button>
                <button
                    className={`rounded-full px-4 py-2 text-sm ${
                        activeTab === 'write' ? 'bg-ink-900 text-white' : 'border border-ink-200 text-ink-600'
                    }`}
                    onClick={() => setActiveTab('write')}
                    type="button"
                >
                    쓰기 메서드
                </button>
                <button
                    className={`rounded-full px-4 py-2 text-sm ${
                        activeTab === 'tx' ? 'bg-ink-900 text-white' : 'border border-ink-200 text-ink-600'
                    }`}
                    onClick={() => setActiveTab('tx')}
                    type="button"
                >
                    트랜잭션 상태
                </button>
            </div>

            {activeTab === 'read' ? (
                <div className="mt-6 grid gap-4">
                    {readFunctions.map((fn) => (
                        <div key={fn.signature} className="rounded-2xl border border-ink-200 bg-white p-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-ink-900">{fn.signature}</p>
                                    <p className="text-xs text-ink-500">state: {fn.stateMutability}</p>
                                </div>
                                <button
                                    className="rounded-full bg-ink-900 px-4 py-2 text-xs text-white"
                                    onClick={() => onRead(fn)}
                                    type="button"
                                >
                                    실행
                                </button>
                            </div>
                            {fn.inputs.length > 0 ? (
                                <div className="mt-3 grid gap-2">
                                    {fn.inputs.map((input, index) => (
                                        <input
                                            key={`${fn.signature}-${index}`}
                                            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs"
                                            placeholder={`${input.name || `arg${index}`} : ${input.type}`}
                                            value={callInputs[fn.signature]?.[String(index)] ?? ''}
                                            onChange={(event) =>
                                                updateCallInput(fn.signature, index, event.target.value)
                                            }
                                        />
                                    ))}
                                </div>
                            ) : null}
                            {callState[fn.signature]?.status ? (
                                <div className="mt-3 rounded-xl bg-ink-50 px-3 py-2 text-xs text-ink-700">
                                    {callState[fn.signature]?.status === 'loading' ? '호출 중...' : null}
                                    {callState[fn.signature]?.status === 'success'
                                        ? callState[fn.signature]?.output
                                        : null}
                                    {callState[fn.signature]?.status === 'error'
                                        ? callState[fn.signature]?.error
                                        : null}
                                </div>
                            ) : null}
                        </div>
                    ))}
                    {readFunctions.length === 0 ? (
                        <p className="text-sm text-ink-500">읽기 메서드가 없습니다.</p>
                    ) : null}
                </div>
            ) : null}

            {activeTab === 'write' ? (
                <div className="mt-6 grid gap-4">
                    {writeFunctions.map((fn) => (
                        <div key={fn.signature} className="rounded-2xl border border-ink-200 bg-white p-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-ink-900">{fn.signature}</p>
                                    <p className="text-xs text-ink-500">state: {fn.stateMutability}</p>
                                </div>
                                <button
                                    className="rounded-full bg-accent-500 px-4 py-2 text-xs text-white"
                                    onClick={() => onWrite(fn)}
                                    type="button"
                                >
                                    실행
                                </button>
                            </div>
                            {fn.inputs.length > 0 ? (
                                <div className="mt-3 grid gap-2">
                                    {fn.inputs.map((input, index) => (
                                        <input
                                            key={`${fn.signature}-${index}`}
                                            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs"
                                            placeholder={`${input.name || `arg${index}`} : ${input.type}`}
                                            value={callInputs[fn.signature]?.[String(index)] ?? ''}
                                            onChange={(event) =>
                                                updateCallInput(fn.signature, index, event.target.value)
                                            }
                                        />
                                    ))}
                                </div>
                            ) : null}
                            {fn.stateMutability === 'payable' ? (
                                <div className="mt-3">
                                    <input
                                        className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs"
                                        placeholder="전송할 ETH (예: 0.01)"
                                        value={callInputs[fn.signature]?.value ?? ''}
                                        onChange={(event) => updatePayableInput(fn.signature, event.target.value)}
                                    />
                                </div>
                            ) : null}
                            {callState[fn.signature]?.status ? (
                                <div className="mt-3 rounded-xl bg-ink-50 px-3 py-2 text-xs text-ink-700">
                                    {callState[fn.signature]?.status === 'loading' ? '트랜잭션 생성 중...' : null}
                                    {callState[fn.signature]?.status === 'pending'
                                        ? `TX: ${callState[fn.signature]?.txHash}`
                                        : null}
                                    {callState[fn.signature]?.status === 'confirming' ? '확정 대기 중...' : null}
                                    {callState[fn.signature]?.status === 'confirmed'
                                        ? callState[fn.signature]?.receipt
                                        : null}
                                    {callState[fn.signature]?.status === 'error'
                                        ? callState[fn.signature]?.error
                                        : null}
                                </div>
                            ) : null}
                            {callState[fn.signature]?.status === 'pending' ? (
                                <button
                                    className="mt-3 rounded-full border border-ink-200 px-4 py-2 text-xs"
                                    onClick={() => onWaitTx(fn.signature)}
                                    type="button"
                                >
                                    확정 대기
                                </button>
                            ) : null}
                        </div>
                    ))}
                    {writeFunctions.length === 0 ? (
                        <p className="text-sm text-ink-500">쓰기 메서드가 없습니다.</p>
                    ) : null}
                </div>
            ) : null}

            {activeTab === 'tx' ? (
                <div className="mt-6 grid gap-4">
                    <div className="rounded-2xl border border-ink-200 bg-white p-4">
                        <p className="text-sm font-semibold text-ink-900">트랜잭션 해시 조회</p>
                        <input
                            className="mt-3 w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs"
                            placeholder="0x..."
                            value={txLookup.hash}
                            onChange={(event) =>
                                setTxLookup((prev) => ({
                                    ...prev,
                                    hash: event.target.value,
                                }))
                            }
                        />
                        <button
                            className="mt-3 rounded-full bg-ink-900 px-4 py-2 text-xs text-white"
                            onClick={onLookupTx}
                            type="button"
                        >
                            상태 확인
                        </button>
                        {txLookup.result ? (
                            <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-ink-50 px-3 py-2 text-xs text-ink-700">
                                {txLookup.result}
                            </pre>
                        ) : null}
                    </div>
                </div>
            ) : null}
        </section>
    );
}
