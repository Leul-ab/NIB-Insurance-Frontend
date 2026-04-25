import api from '../axios';

/**
 * Shared request body for all change-password endpoints
 */
export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

/**
 * Generic response (adjust if backend later returns more data)
 */
export interface ChangePasswordResponse {
    message?: string;
}

/**
 * Operator change password
 */
export const changeOperatorPassword = async (
    data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
    const response = await api.post<ChangePasswordResponse>(
        '/Operator/change-password',
        data
    );
    return response.data;
};

/**
 * Finance change password
 */
export const changeFinancePassword = async (
    data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
    const response = await api.post<ChangePasswordResponse>(
        '/Finance/change-password',
        data
    );
    return response.data;
};

/**
 * Client change password
 */
export const changeClientPassword = async (
    data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
    const response = await api.post<ChangePasswordResponse>(
        '/Client/change-password',
        data
    );
    return response.data;
};

/**
 * Admin change password
 */
export const changeAdminPassword = async (
    data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
    const response = await api.post<ChangePasswordResponse>(
        '/Admin/change-password',
        data
    );
    return response.data;
};

/**
 * Manager change password
 */
export const changeManagerPassword = async (
    data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
    const response = await api.post<ChangePasswordResponse>(
        '/Manager/change-password',
        data
    );
    return response.data;
};

export const changePasswordByRole = async (
    role: string,
    data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
    const normalizedRole = role.toLowerCase();

    switch (normalizedRole) {
        case 'admin':
        case 'superadmin':
            return changeAdminPassword(data);
        case 'manager':
            return changeManagerPassword(data);
        case 'operator':
        case 'operatingofficer':
            return changeOperatorPassword(data);
        case 'finance':
            return changeFinancePassword(data);
        case 'client':
        case 'customer':
            return changeClientPassword(data);
        default:
            throw new Error(`Unsupported role for password change: ${role}`);
    }
};

