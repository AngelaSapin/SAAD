<?php
/**
 * Facebook Messenger Configuration
 * 
 * SECURITY WARNING: 
 * - Never commit this file to public repositories
 * - Add to .gitignore
 * - Keep credentials confidential
 */

return [
    // =============================================
    // FACEBOOK APP CREDENTIALS
    // =============================================
    
    // App ID from Facebook Developer Portal
    'app_id' => '779039621878955',
    
    // App Secret from Facebook Developer Portal
    // KEEP THIS SECRET - Never expose publicly
    'app_secret' => 'addb4acbfb9046822542b607d3b55b60',
    
    // =============================================
    // WEBHOOK CONFIGURATION
    // =============================================
    
    // Verify Token - You create this, must match Facebook App Dashboard
    // You can change this to any random string
    'verify_token' => 'SPIST_VERIFY_TOKEN_2026',
    
    // =============================================
    // PAGE ACCESS TOKEN
    // =============================================
    
    // Generate this from: Facebook App Dashboard > Messenger > Settings > Access Tokens
    // Steps:
    // 1. Click "Add or Remove Pages"
    // 2. Select your SPIST Facebook Page
    // 3. Click "Generate Token" next to the page
    // 4. Copy the token and paste it below
    //
    // NOTE: This token may expire. For production, use a long-lived token.
    'page_access_token' => 'EAALEiEvtlKsBQkQRSEiolsJgpzYdk68rybpTl6cZA7hKZA0YIiZBjTl6cSQ2ekzuFtZC8irnBhUXjHyD21oMJfgdxlJXyEeL8ltRYIG0LvVAoYICzhVsl06QrMElCqC3aQJl7fAZCJF6s38RYSPgb4lnWQeJRTknZCUA1ox3kfZChGK4YTU6zuVpxcV4zFAhgxUtssHSwZDZD',
    
    // =============================================
    // API SETTINGS
    // =============================================
    
    // Facebook Graph API Version (v21.0 is current as of Feb 2026)
    'api_version' => 'v21.0',
    
    // Enable debug logging
    'debug' => true,
    
    // Log file path
    'log_file' => __DIR__ . '/facebook-webhook-log.txt'
];
