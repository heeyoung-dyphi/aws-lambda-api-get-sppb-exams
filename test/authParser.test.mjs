import { authParser } from '../src/utils/authParser.mjs';
import { AuthenticationError } from '../src/core/error.mjs';

describe('authParser', () => {
  const createBasicAuthHeader = (email, password) => {
    const credentials = `${email}:${password}`;
    const encoded = Buffer.from(credentials, 'utf-8').toString('base64');
    return `Basic ${encoded}`;
  };

  test('should parse valid Basic Auth credentials', () => {
    const headers = {
      Authorization: createBasicAuthHeader('test@example.com', 'password123')
    };
    
    const result = authParser(headers);
    
    expect(result.email).toBe('test@example.com');
    expect(result.password).toBe('password123');
  });

  test('should handle lowercase authorization header', () => {
    const headers = {
      authorization: createBasicAuthHeader('user@test.com', 'mypass')
    };
    
    const result = authParser(headers);
    
    expect(result.email).toBe('user@test.com');
    expect(result.password).toBe('mypass');
  });

  test('should throw AuthenticationError when Authorization header is missing', () => {
    const headers = {};
    
    expect(() => authParser(headers)).toThrow(AuthenticationError);
    expect(() => authParser(headers)).toThrow('Unauthorized');
  });

  test('should throw AuthenticationError for non-Basic auth', () => {
    const headers = {
      Authorization: 'Bearer some-token'
    };
    
    expect(() => authParser(headers)).toThrow(AuthenticationError);
    expect(() => authParser(headers)).toThrow('Unauthorized');
  });

  test('should throw AuthenticationError for invalid base64', () => {
    const headers = {
      Authorization: 'Basic invalid-base64!'
    };
    
    expect(() => authParser(headers)).toThrow(AuthenticationError);
  });

  test('should throw AuthenticationError when credentials lack colon', () => {
    const malformedCredentials = Buffer.from('emailwithoutcolon', 'utf-8').toString('base64');
    const headers = {
      Authorization: `Basic ${malformedCredentials}`
    };
    
    expect(() => authParser(headers)).toThrow(AuthenticationError);
  });

  test('should throw AuthenticationError for empty email', () => {
    const headers = {
      Authorization: createBasicAuthHeader('', 'password')
    };
    
    expect(() => authParser(headers)).toThrow(AuthenticationError);
  });

  test('should throw AuthenticationError for empty password', () => {
    const headers = {
      Authorization: createBasicAuthHeader('user@test.com', '')
    };
    
    expect(() => authParser(headers)).toThrow(AuthenticationError);
  });

  test('should handle special characters in credentials', () => {
    const headers = {
      Authorization: createBasicAuthHeader('user+test@example.com', 'p@ssw0rd!')
    };
    
    const result = authParser(headers);
    
    expect(result.email).toBe('user+test@example.com');
    expect(result.password).toBe('p@ssw0rd!');
  });

  test('should preserve error statusCode', () => {
    const headers = {};
    
    try {
      authParser(headers);
    } catch (error) {
      expect(error.statusCode).toBe(401);
    }
  });
});