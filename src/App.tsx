import { useMemo, useState } from 'react';
import useConnection from './hooks/useConnection';
import useContracts from './hooks/useContracts';
import useContractFunctions from './hooks/useContractFunctions';
import useContractInstances from './hooks/useContractInstances';
import useContractCalls from './hooks/useContractCalls';
import useRpcTools from './hooks/useRpcTools';
import useWalletBalance from './hooks/useWalletBalance';
import Sidebar from './components/Sidebar';
import ContractPanel from './components/ContractPanel';

export default function App() {
    const {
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
        selectedKey,
    } = useConnection();
    const {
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
    } = useContracts();
    const [activeTab, setActiveTab] = useState<'read' | 'write' | 'tx'>('read');
    const [search, setSearch] = useState('');

    const functionMeta = useContractFunctions(selectedContract);
    const { readContract, writeContract } = useContractInstances(
        selectedContract,
        connection.provider,
        signerInfo.signer,
    );

    const { callInputs, callState, updateCallInput, updatePayableInput, handleRead, handleWrite, handleWaitTx } =
        useContractCalls({
            readContract,
            writeContract,
            provider: connection.provider,
            rpcError: connection.error,
            signerError: signerInfo.error,
        });

    const { rpcStatus, checkRpc, txLookup, setTxLookup, lookupTx } = useRpcTools(connection.provider);

    const {
        balance,
        status: balanceStatus,
        error: balanceError,
    } = useWalletBalance(connection.provider, selectedKey?.address);

    const readFunctions = useMemo(
        () => functionMeta.functions.filter((fn) => ['view', 'pure'].includes(fn.stateMutability)),
        [functionMeta.functions],
    );
    const writeFunctions = useMemo(
        () => functionMeta.functions.filter((fn) => !['view', 'pure'].includes(fn.stateMutability)),
        [functionMeta.functions],
    );

    const filteredRead = useMemo(
        () => readFunctions.filter((fn) => fn.signature.toLowerCase().includes(search.toLowerCase())),
        [readFunctions, search],
    );
    const filteredWrite = useMemo(
        () => writeFunctions.filter((fn) => fn.signature.toLowerCase().includes(search.toLowerCase())),
        [writeFunctions, search],
    );

    return (
        <div className="min-h-screen px-4 py-10 lg:px-10">
            <header className="mx-auto mb-10 flex max-w-6xl flex-col gap-3">
                <span className="text-sm uppercase tracking-[0.1em] text-ink-500">
                    Dashboard for Development of contracts
                </span>
                <h1 className="text-3xl font-semibold text-ink-900 md:text-4xl">Contract Console (Require RPC, ABI)</h1>
                <p className="max-w-3xl text-base text-ink-600">
                    RPC, 컨트랙트 주소, ABI를 입력하면 읽기/쓰기 메서드를 바로 실행하고 트랜잭션 상태를 확인할 수
                    있습니다.
                </p>
            </header>

            <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_1.9fr]">
                <Sidebar
                    rpcList={rpcList}
                    selectedRpcId={selectedRpcId}
                    onSelectRpc={setSelectedRpcId}
                    newRpc={newRpc}
                    setNewRpc={setNewRpc}
                    onAddRpc={addRpc}
                    onDeleteRpc={deleteRpc}
                    rpcStatus={rpcStatus}
                    connectionError={connection.error}
                    onCheckRpc={checkRpc}
                    keyList={keyList}
                    selectedKeyId={selectedKeyId}
                    onSelectKey={setSelectedKeyId}
                    newKey={newKey}
                    setNewKey={setNewKey}
                    onAddKey={addKey}
                    onDeleteKey={deleteKey}
                    persistKey={persistKey}
                    setPersistKey={setPersistKey}
                    signerError={signerInfo.error}
                    selectedKeyAddress={selectedKey?.address}
                    selectedKeyBalance={balance}
                    balanceStatus={balanceStatus}
                    balanceError={balanceError}
                    contracts={contracts}
                    selectedId={selectedId}
                    onSelectContract={setSelectedId}
                    onDeleteContract={deleteContract}
                    onEditContract={startEdit}
                    newContract={newContract}
                    setNewContract={setNewContract}
                    onAddContract={addContract}
                    editingId={editingId}
                    editContract={editContract}
                    setEditContract={setEditContract}
                    onUpdateContract={updateContract}
                    onCancelEdit={cancelEdit}
                />

                <ContractPanel
                    selectedContract={selectedContract}
                    search={search}
                    setSearch={setSearch}
                    functionError={functionMeta.error}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    readFunctions={filteredRead}
                    writeFunctions={filteredWrite}
                    callInputs={callInputs}
                    callState={callState}
                    onRead={handleRead}
                    onWrite={handleWrite}
                    onWaitTx={handleWaitTx}
                    updateCallInput={updateCallInput}
                    updatePayableInput={updatePayableInput}
                    txLookup={txLookup}
                    setTxLookup={setTxLookup}
                    onLookupTx={lookupTx}
                />
            </div>
        </div>
    );
}
