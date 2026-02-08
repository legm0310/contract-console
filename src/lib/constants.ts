export const STORAGE_KEYS = {
    connection: 'contractConsole.connection',
    contracts: 'contractConsole.contracts',
    selected: 'contractConsole.selected',
    persistKey: 'contractConsole.persistKey',
    rpcList: 'contractConsole.rpcList',
    rpcSelected: 'contractConsole.rpcSelected',
    keyList: 'contractConsole.keyList',
    keySelected: 'contractConsole.keySelected',
};

export const DEFAULT_RPC_URL = 'https://rpc.ankr.com/eth';

export const DEFAULT_PRIVATE_KEY = '0x0000000000000000000000000000000000000000000000000000000000000000';

export const SAMPLE_ABI = [
    'function name() view returns (string)',
    'function symbol() view returns (string)',
    'function decimals() view returns (uint8)',
    'function totalSupply() view returns (uint256)',
    'function balanceOf(address owner) view returns (uint256)',
    'function transfer(address to, uint256 amount) returns (bool)',
];
