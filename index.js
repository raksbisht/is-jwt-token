/**
 * is-jwt-token - A lightweight utility to validate JWT token format
 *
 * Validates if a string is a properly formatted JWT token without verifying signatures.
 * Checks the structural integrity and format compliance of JWT tokens.
 */

'use strict';

/**
 * Validates if a string is a properly formatted JWT token
 * @param {any} token - The token to validate
 * @returns {boolean} True if token is a valid JWT format, false otherwise
 */
function isJWT(token) {
    // Handle null/undefined/empty cases
    if (token == null || token === '') {
        return false;
    }

    // Must be a string
    if (typeof token !== 'string') {
        return false;
    }

    // Trim whitespace
    token = token.trim();

    // Check if empty after trimming
    if (token === '') {
        return false;
    }

    // JWT must have exactly 3 parts separated by dots
    const parts = token.split('.');
    if (parts.length !== 3) {
        return false;
    }

    const [header, payload, signature] = parts;

    // All parts must be non-empty strings
    if (!header || !payload || !signature) {
        return false;
    }

    // Validate each part is proper base64url encoding (A-Z, a-z, 0-9, -, _ and no padding)
    const base64UrlRegex = /^[A-Za-z0-9_-]+$/;
    if (!base64UrlRegex.test(header) || !base64UrlRegex.test(payload) || !base64UrlRegex.test(signature)) {
        return false;
    }

    // Try to parse header and payload as JSON
    try {
        const headerObj = JSON.parse(base64UrlDecode(header));
        const payloadObj = JSON.parse(base64UrlDecode(payload));

        // Header should be an object with at least 'alg' property
        if (typeof headerObj !== 'object' || headerObj === null || typeof headerObj.alg !== 'string' || headerObj.alg === '') {
            return false;
        }

        // Payload should be an object
        if (typeof payloadObj !== 'object' || payloadObj === null || Array.isArray(payloadObj)) {
            return false;
        }

        return true;
    } catch (error) {
        // If JSON parsing fails, it's not a valid JWT
        return false;
    }
}

/**
 * Decodes a base64url encoded string
 * @param {string} str - Base64url encoded string
 * @returns {string} Decoded string
 */
function base64UrlDecode(str) {
    // Convert base64url to base64
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');

    // Add padding if needed
    while (base64.length % 4) {
        base64 += '=';
    }

    // Decode base64 to string
    return Buffer.from(base64, 'base64').toString('utf8');
}

// Export single function
module.exports = isJWT;
