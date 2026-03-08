# quick2emergency | Clinical Triage Engine

A high-performance medical search engine built with Next.js 15, Firebase, and Genkit AI.

## Version 2 Baseline (Current)
This project is currently at **Version 2**. 
Key updates:
- **Simplified Specialty Management**: 3-star suitability matrix for hospitals.
- **Optimized Ranking**: Removed distance metrics; focus on specialized suitability and wait times.
- **Clean UI**: Removed clinical noise (suitability percentages) from the results screen.

## Architecture
This application uses a relational model implemented in Firestore to map patient symptoms to the most suitable medical facilities.

### Core Entities
1.  **Hospitals**: Medical facilities with operational metadata (wait times, major center status).
2.  **Specialties (Treatment Categories)**: A unified, hierarchical table of medical units.
3.  **Conditions (Search Keywords)**: Natural language aliases mapping users to Specialties.

## Development & Deployment
To save this version to your GitHub repository, run the following in your terminal:

```bash
git add .
git commit -m "release: version 2 - simplified clinical matrix and search ranking"
git push origin main
```

## Admin Access
Access the CMS at `/admin` using the secure Administrator API Key.
