// test/api-test.ts
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001';

async function testAPI() {
  console.log('Testing Ticket Management API...\n');

  try {
    // Test 1: Health check
    console.log('1. Testing server health...');
    const healthResponse = await axios.get(`${API_BASE_URL}`);
    console.log('✓ Server is running\n');

    // Test 2: Create a test user
    console.log('2. Testing user creation...');
    const userResponse = await axios.post(`${API_BASE_URL}/users/create`, {
      name: 'Test Admin',
      email: 'testadmin@example.com',
      password: 'password123',
      role: 'ADMIN'
    });
    console.log('✓ User created:', userResponse.data.user.id);

    // Test 3: Login
    console.log('\n3. Testing login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'testadmin@example.com',
      password: 'password123'
    });
    console.log('✓ Login successful');
    const token = loginResponse.data.user.id; // In a real app, this would be a JWT token
    
    // Test 4: Create a ticket
    console.log('\n4. Testing ticket creation...');
    const ticketResponse = await axios.post(`${API_BASE_URL}/tickets`, {
      title: 'Test Ticket',
      description: 'This is a test ticket',
      userId: userResponse.data.user.id // Use the created user ID
    });
    console.log('✓ Ticket created:', ticketResponse.data.id);
    const ticketId = ticketResponse.data.id;
    
    // Test 5: Get all tickets
    console.log('\n5. Testing get all tickets...');
    const allTicketsResponse = await axios.get(`${API_BASE_URL}/tickets/all`);
    console.log('✓ Retrieved', allTicketsResponse.data.length, 'tickets');
    
    // Test 6: Update ticket status
    console.log('\n6. Testing ticket status update...');
    const updateResponse = await axios.patch(`${API_BASE_URL}/tickets/${ticketId}/update`, {
      status: 'in-progress'
    });
    console.log('✓ Ticket status updated');
    
    // Test 7: Add a comment
    console.log('\n7. Testing adding comment...');
    const commentResponse = await axios.post(`${API_BASE_URL}/tickets/${ticketId}/comment`, {
      userId: userResponse.data.user.id,
      content: 'This is a test comment'
    });
    console.log('✓ Comment added');
    
    console.log('\n✓ All API tests passed successfully!');
    
  } catch (error: any) {
    console.error('✗ API test failed:', error.response?.data || error.message);
  }
}

testAPI();