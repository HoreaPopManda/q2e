# **App Name**: quick2emergency

## Core Features:

- Specialty Finder Tool: A generative AI tool that leverages fuzzy matching logic (e.g., Levenshtein distance) to accurately map user-inputted conditions (e.g., 'hart attack') to relevant medical specialties (e.g., 'Cardiology') by querying a ConditionKeyword database, and suggests common specialties via clickable tags for quick selection.
- Emergency Hospital Rankings: Displays a ranked list of hospitals based on an intelligent algorithm considering match type (Universal vs. Specialty), suitability scores from the database for the identified specialty, and simulated distance, presenting all hospitals ranked by size for universal conditions.
- Interactive Hospital Cards: Presents comprehensive hospital details on cards, including hospital name, simulated wait times (15-120 mins), simulated distance, a direct 'Get Directions' functionality using Google Maps URLs, and a 'Call' button with a tel: link using the hospital's phone number.
- Secure Admin Portal: A protected '/admin' route providing a dedicated interface for authorized administrators to efficiently manage (create, read, update, delete) hospital, specialty, sub-specialty, and condition keyword data, including suitability scores, in the database.
- API Key Based Authentication: Implements a robust administrative login mechanism using a static API key, securely entered by the user, stored in 'sessionStorage' on the frontend, and validated against a backend secret via Cloud Functions for all admin API requests.
- Persistent Safety Banner: A high-contrast, 'Red' sticky banner displayed prominently at the top of every page, stating: '🚨 EMERGENCY: If this is a life-threatening condition, call 000 immediately.'
- Informational Disclaimer Footer: A static footer present on all pages, displaying the disclaimer: 'Suitability scores are informational only and not medical advice. Defer to professional triage.' and including a clear copyright notice and build version for informational and debugging purposes.
- Homepage Guidance and Quick Specialty Selection: Provides users with clear introductory text and an auto-rotating example line featuring high-scoring hospital+subspecialty pairs. Below the search bar, popularity-ranked, clickable chips for common medical specialties (filtered by showOnHomepage flag) are displayed to facilitate quick discovery.

## Style Guidelines:

- Primary color: A professional and trustworthy medium-dark blue (#2289CC), reflecting medical authority and calm.
- Background color: A very subtle and clean light blue-grey (#EDF4F8) to promote clarity and a medical-grade aesthetic.
- Accent color: A fresh, cool green (#4DCCB9) for secondary interactive elements, signifying health and action.
- Critical banner color: A vibrant, unmistakable emergency red (#FF0000) for the persistent safety banner and '000' call-to-action.
- All text uses 'Inter', a grotesque sans-serif font, with variations in weight and size to emphasize key information (e.g., instructions, examples) and ensure high readability across headlines and body text on mobile devices.
- A clear, small-font copyright notice and build version are displayed in the footer for informational and debugging purposes.
- Utilize a consistent set of crisp, outline-style icons, including a prominent medical cross logo in the header, to maintain a clean, professional, and easily scannable interface, particularly for navigation and interactive elements.
- Implement a mobile-first, responsive grid layout, especially for the landing page which prioritizes a centered search input and quick-access specialty tags, ensuring clear information hierarchy, prominent call-to-actions, and an 'instant-feel' experience with minimal visual clutter across all devices.
- Subtle, fast, and highly performant micro-interactions for state changes, search feedback, and card expansions, and fade transitions for the auto-rotating example line, to contribute to an 'instant-feel' and intuitive user experience without perceived delays.