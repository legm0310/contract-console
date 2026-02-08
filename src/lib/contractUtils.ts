import type { FunctionFragment, InterfaceAbi } from 'ethers';
import { SAMPLE_ABI } from './constants';

export type AbiInput = string | unknown;

export type ContractRecord = {
    id: string;
    name: string;
    address: string;
    abi: InterfaceAbi;
    abiInput: string;
    isSample?: boolean;
};

export type FunctionEntry = {
    signature: string;
    name: string;
    stateMutability: string;
    inputs: { name?: string; type: string }[];
    outputs: { name?: string; type: string }[];
};

export const createId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

export const createSampleContract = (): ContractRecord => ({
    id: createId(),
    name: 'Sample ERC20 (주소 교체 필요)',
    address: '0x0000000000000000000000000000000000000000',
    abi: SAMPLE_ABI,
    abiInput: JSON.stringify(SAMPLE_ABI, null, 2),
    isSample: true,
});

export const parseAbiInput = (text: string): InterfaceAbi => {
    const trimmed = text.trim();
    if (!trimmed) {
        throw new Error('ABI가 비어 있습니다.');
    }
    let parsed: unknown;
    try {
        parsed = JSON.parse(trimmed);
    } catch {
        // 작은따옴표로 된 문자열을 큰따옴표로 바꿔서 JSON으로 파싱 시도
        const normalized = trimmed.replace(/'([^']*)'/g, '"$1"').replace(/,(\s*)]/g, '$1]');
        parsed = JSON.parse(normalized);
    }
    if (parsed && typeof parsed === 'object' && 'abi' in (parsed as Record<string, unknown>)) {
        parsed = (parsed as { abi: unknown }).abi;
    }
    if (!Array.isArray(parsed)) {
        throw new Error('ABI는 배열 형식이어야 합니다.');
    }
    return parsed as InterfaceAbi;
};

export const formatOutput = (value: unknown) => {
    if (value === null || value === undefined) {
        return '';
    }
    if (typeof value === 'string') {
        return value;
    }
    try {
        return JSON.stringify(value, (key, val) => (typeof val === 'bigint' ? val.toString() : val), 2);
    } catch (error) {
        return String(value);
    }
};

export const parseInputValue = (type: string, raw: string) => {
    const value = raw?.trim() ?? '';
    if (type.includes('[') || type.startsWith('tuple')) {
        if (!value) {
            return [];
        }
        return JSON.parse(value);
    }
    if (type === 'bool') {
        if (value === '') {
            throw new Error('bool 값이 필요합니다.');
        }
        return value === 'true' || value === '1';
    }
    if (type.startsWith('uint') || type.startsWith('int')) {
        if (value === '') {
            throw new Error('정수 값이 필요합니다.');
        }
        return BigInt(value);
    }
    if (type === 'address') {
        if (!value) {
            throw new Error('주소가 필요합니다.');
        }
        return value;
    }
    if (type === 'string') {
        return value;
    }
    if (type.startsWith('bytes')) {
        return value;
    }
    return value;
};

export const buildFunctionEntry = (fragment: FunctionFragment): FunctionEntry => {
    const signature = `${fragment.name}(${fragment.inputs.map((input) => input.type).join(',')})`;
    return {
        signature,
        name: fragment.name,
        stateMutability: fragment.stateMutability,
        inputs: [...fragment.inputs],
        outputs: fragment.outputs ? [...fragment.outputs] : [],
    };
};
