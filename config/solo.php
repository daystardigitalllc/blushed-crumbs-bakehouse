<?php

return [
    // Standalone single-bakery install: hides the SaaS marketing and sign-up pages.
    'enabled' => (bool) env('SOLO_SITE', false),
];
