import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import PayoutForm from './PayoutForm';

const PayoutPage: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <PayoutForm />
        
        {/* Test Claim IDs section */}
        <Box sx={{ mt: 4, p: 3, bgcolor: '#f5f5f5', borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            Test Claim IDs
          </Typography>
          <Typography variant="body2" paragraph>
            For testing purposes, you can use these sample Claim IDs:
          </Typography>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: 1,
            fontFamily: 'monospace',
            fontSize: '0.875rem'
          }}>
            <div>20e73b0a-a793-4412-8e0e-be287d3b0611</div>
            <div>f47ac10b-58cc-4372-a567-0e02b2c3d479</div>
            <div>550e8400-e29b-41d4-a716-446655440000</div>
          </Box>
        </Box>
      </Box>
    </Container>
  );
};

export default PayoutPage; 