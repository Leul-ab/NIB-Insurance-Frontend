import React, { useState } from "react";
import {
    Box,
    Card,
    CardContent,
    TextField,
    Button,
    Typography,
    Alert,
    CircularProgress,
    Paper,
    Grid,
    IconButton,
    Snackbar,
    Divider,
    Chip,
    Stack,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import PendingIcon from "@mui/icons-material/Pending";
import PaidIcon from "@mui/icons-material/Paid";
import { payoutClaim, type PayoutResponse } from "../../../api/Finance/financePayoutApi";

const PayoutForm: React.FC = () => {
    // State for form inputs
    const [claimId, setClaimId] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [payoutData, setPayoutData] = useState<PayoutResponse | null>(null);
    const [copiedField, setCopiedField] = useState<string>("");

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!claimId.trim()) {
            setError("Please enter a Claim ID");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");
        setPayoutData(null);

        try {
            const result = await payoutClaim(claimId.trim());
            setPayoutData(result);
            setSuccess(`Payout processed successfully for Claim ID: ${claimId}`);

            // Clear the input field
            setClaimId("");
        } catch (err: any) {
            console.error("Payout error:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to process payout. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Handle copying text to clipboard
    const handleCopyToClipboard = (text: string, fieldName: string) => {
        navigator.clipboard.writeText(text)
            .then(() => {
                setCopiedField(fieldName);
                setTimeout(() => setCopiedField(""), 2000);
            })
            .catch(err => console.error("Failed to copy:", err));
    };

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-ET', {
            style: 'currency',
            currency: 'ETB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    // Format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short'
        }).format(date);
    };

    // Get status chip color and icon
    const getStatusConfig = (status: string) => {
        const statusLower = status.toLowerCase();

        switch (statusLower) {
            case 'paid':
                return {
                    color: 'success' as const,
                    icon: <CheckCircleIcon fontSize="small" />,
                    label: 'Paid'
                };
            case 'pending':
                return {
                    color: 'warning' as const,
                    icon: <PendingIcon fontSize="small" />,
                    label: 'Pending'
                };
            case 'failed':
                return {
                    color: 'error' as const,
                    icon: <ErrorIcon fontSize="small" />,
                    label: 'Failed'
                };
            default:
                return {
                    color: 'default' as const,
                    icon: null,
                    label: status
                };
        }
    };

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
            <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
                Process Claim Payout
            </Typography>

            <Typography variant="body1" color="text.secondary" paragraph>
                Enter a Claim ID to process the payout. The system will validate the claim and
                initiate the payment process.
            </Typography>

            <Grid container spacing={3}>
                {/* Left side: Form */}
                <Grid item xs={12} md={6}>
                    <Card elevation={3}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Process New Payout
                            </Typography>

                            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                                <TextField
                                    fullWidth
                                    label="Claim ID"
                                    variant="outlined"
                                    value={claimId}
                                    onChange={(e) => setClaimId(e.target.value)}
                                    placeholder="Enter Claim ID (e.g., 20e73b0a-a793-4412-8e0e-be287d3b0611)"
                                    disabled={loading}
                                    required
                                    sx={{ mb: 3 }}
                                    helperText="Enter the unique identifier for the claim"
                                />

                                <Button
                                    fullWidth
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={loading || !claimId.trim()}
                                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PaidIcon />}
                                    sx={{
                                        py: 1.5,
                                        background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                                        '&:hover': {
                                            background: 'linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)',
                                        },
                                    }}
                                >
                                    {loading ? 'Processing Payout...' : 'Process Payout'}
                                </Button>
                            </Box>

                            {error && (
                                <Alert
                                    severity="error"
                                    sx={{ mt: 3 }}
                                    onClose={() => setError("")}
                                >
                                    {error}
                                </Alert>
                            )}

                            {success && (
                                <Alert
                                    severity="success"
                                    sx={{ mt: 3 }}
                                    onClose={() => setSuccess("")}
                                >
                                    {success}
                                </Alert>
                            )}
                        </CardContent>
                    </Card>

                    {/* Instructions Card */}
                    <Card elevation={2} sx={{ mt: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Instructions
                            </Typography>
                            <Stack spacing={1}>
                                <Typography variant="body2">
                                    1. Enter the Claim ID from an approved claim
                                </Typography>
                                <Typography variant="body2">
                                    2. Click "Process Payout" to initiate payment
                                </Typography>
                                <Typography variant="body2">
                                    3. The system will validate and process the payout
                                </Typography>
                                <Typography variant="body2">
                                    4. A payout reference will be generated upon success
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                    Note: Only approved claims are eligible for payout
                                </Typography>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Right side: Payout Details */}
                <Grid item xs={12} md={6}>
                    <Card elevation={3}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Payout Details
                            </Typography>

                            {payoutData ? (
                                <Box>
                                    {/* Status Section */}
                                    <Box sx={{
                                        p: 2,
                                        mb: 3,
                                        borderRadius: 2,
                                        backgroundColor: '#f8f9fa',
                                        border: '1px solid #e0e0e0'
                                    }}>
                                        <Grid container alignItems="center" spacing={2}>
                                            <Grid item>
                                                {getStatusConfig(payoutData.payoutStatus).icon}
                                            </Grid>
                                            <Grid item xs>
                                                <Typography variant="subtitle2" color="text.secondary">
                                                    Payout Status
                                                </Typography>
                                                <Chip
                                                    label={getStatusConfig(payoutData.payoutStatus).label}
                                                    color={getStatusConfig(payoutData.payoutStatus).color}
                                                    size="small"
                                                    sx={{ mt: 0.5 }}
                                                />
                                            </Grid>
                                            <Grid item>
                                                <Typography variant="subtitle2" color="text.secondary">
                                                    Claim Status
                                                </Typography>
                                                <Chip
                                                    label={payoutData.claimStatus}
                                                    color="info"
                                                    size="small"
                                                    sx={{ mt: 0.5 }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Box>

                                    {/* Amount Section */}
                                    <Box sx={{ mb: 3 }}>
                                        <Typography variant="h4" color="primary" gutterBottom>
                                            {formatCurrency(payoutData.approvedAmount)}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Approved Amount
                                        </Typography>
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    {/* Details Grid */}
                                    <Grid container spacing={2}>
                                        {/* Claim ID */}
                                        <Grid item xs={12}>
                                            <DetailRow
                                                label="Claim ID"
                                                value={payoutData.claimId}
                                                onCopy={() => handleCopyToClipboard(payoutData.claimId, "claimId")}
                                                copied={copiedField === "claimId"}
                                            />
                                        </Grid>

                                        {/* Payout Reference */}
                                        <Grid item xs={12}>
                                            <DetailRow
                                                label="Payout Reference"
                                                value={payoutData.payoutReference}
                                                onCopy={() => handleCopyToClipboard(payoutData.payoutReference, "payoutReference")}
                                                copied={copiedField === "payoutReference"}
                                            />
                                        </Grid>

                                        {/* Client Details */}
                                        <Grid item xs={12} sm={6}>
                                            <Typography variant="subtitle2" color="text.secondary">
                                                Client Name
                                            </Typography>
                                            <Typography variant="body1">
                                                {payoutData.clientFullName}
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <Typography variant="subtitle2" color="text.secondary">
                                                Phone Number
                                            </Typography>
                                            <Typography variant="body1">
                                                {payoutData.clientPhoneNumber}
                                            </Typography>
                                        </Grid>

                                        {/* Payment Date */}
                                        <Grid item xs={12}>
                                            <Typography variant="subtitle2" color="text.secondary">
                                                Paid At
                                            </Typography>
                                            <Typography variant="body1">
                                                {formatDate(payoutData.paidAt)}
                                            </Typography>
                                        </Grid>
                                    </Grid>

                                    {/* Action Buttons */}
                                    <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                                        <Button
                                            variant="outlined"
                                            startIcon={<ContentCopyIcon />}
                                            onClick={() => handleCopyToClipboard(JSON.stringify(payoutData, null, 2), "allData")}
                                        >
                                            Copy All Data
                                        </Button>
                                        <Button
                                            variant="contained"
                                            onClick={() => {
                                                setPayoutData(null);
                                                setSuccess("");
                                            }}
                                        >
                                            Process Another Payout
                                        </Button>
                                    </Box>
                                </Box>
                            ) : (
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 8,
                                        textAlign: 'center',
                                        backgroundColor: '#fafafa',
                                        borderRadius: 2,
                                    }}
                                >
                                    <PaidIcon sx={{ fontSize: 60, color: '#e0e0e0', mb: 2 }} />
                                    <Typography variant="body1" color="text.secondary">
                                        Process a payout to see the details here
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                        The payout reference, status, and payment information will appear here
                                    </Typography>
                                </Paper>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Snackbar for copy notifications */}
            <Snackbar
                open={copiedField !== ""}
                autoHideDuration={2000}
                onClose={() => setCopiedField("")}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity="success" sx={{ width: '100%' }}>
                    {copiedField === "allData" ? "All data copied to clipboard!" : `${copiedField} copied to clipboard!`}
                </Alert>
            </Snackbar>
        </Box>
    );
};

// Helper component for detail rows with copy functionality
interface DetailRowProps {
    label: string;
    value: string;
    onCopy: () => void;
    copied: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value, onCopy, copied }) => (
    <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 1.5,
        backgroundColor: '#f8f9fa',
        borderRadius: 1,
        border: '1px solid #e0e0e0'
    }}>
        <Box>
            <Typography variant="subtitle2" color="text.secondary">
                {label}
            </Typography>
            <Typography
                variant="body2"
                sx={{
                    fontFamily: 'monospace',
                    wordBreak: 'break-all'
                }}
            >
                {value}
            </Typography>
        </Box>
        <IconButton
            onClick={onCopy}
            size="small"
            color={copied ? "success" : "default"}
            title={`Copy ${label}`}
        >
            <ContentCopyIcon fontSize="small" />
        </IconButton>
    </Box>
);

export default PayoutForm;