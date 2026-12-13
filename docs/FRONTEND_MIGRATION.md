# Frontend Migration Plan

## Overview

The SC-200 Study Buddy currently has **two frontends**:

1. **Legacy SPA** (`content/study-spa/index.html`, ~6,500 lines) — a single vanilla JS HTML file with inline CSS and JS
2. **Next.js App** (`src/`, ~30 files) — a modern React/TypeScript application with App Router

This document outlines the plan to fully retire the legacy SPA and make the Next.js app the sole frontend.

## Current State

### Next.js App Features (✅ Complete)

| Feature | Status | Notes |
|---------|--------|-------|
| Dashboard | ✅ | Progress overview, weak objectives, recent activity, quick actions |
| Learn (Lessons) | ✅ | 20 lessons with topics, hands-on, scenarios, labs, flashcards, knowledge checks, summary, references |
| Practice Exam | ✅ | Domain quizzes and full mock exams with scoring |
| Review | ✅ | Missed questions, flagged questions, low-confidence answers, flashcards to review, bookmarks |
| Progress | ✅ | Mastery by domain, score trends, knowledge-check history, weak objectives, settings, backup/restore |
| Labs | ✅ | Hands-on lab environments with Docker |
| KQL Lab | ✅ | Kusto Query Language practice with dataset and exercises |
| Notes | ✅ | Personal notes and highlights anchored to content blocks |
| Search | ✅ | Full-text search across lessons, labs, and questions |
| Flashcards | ✅ | **NEW** — Dedicated flashcard study page with filters, shuffle, and progress tracking |
| Summary | ✅ | **NEW** — Exam domain overview with objectives, progress, and study plan |
| Error Handling | ✅ | **NEW** — React Error Boundary for graceful error display |
| Theme Support | ✅ | Dark/light/system theme with localStorage persistence |
| Accessibility | ✅ | Skip links, keyboard navigation, ARIA labels, focus management |
| Responsive Design | ✅ | Collapsible sidebar, mobile navigation bar |

### Legacy SPA Features (🔄 To Migrate)

| Feature | Status | Notes | |
|---------|--------|-------|---|
| Chapter-based navigation | ✅ Migrated | Mapped to domain-based lesson structure in Next.js |
| Topic content | ✅ Migrated | JSON-based lessons with rich block rendering |
| Flashcards | ✅ Migrated | Both inline (lesson) and standalone (flashcards page) |
| Scenarios | ✅ Migrated | Within lesson tabs |
| Knowledge checks | ✅ Migrated | Within lesson tabs and practice exams |
| Lab runner | ✅ Migrated | LabView component with Docker integration |
| AI Assistant | ✅ Migrated | Assistant component with Foundry proxy |
| Progress tracking | ✅ Migrated | StudyProvider with localStorage persistence |
| Chapter summary | ✅ Migrated | Summary page with domain breakdown |

## Migration Status

### Phase 1: Feature Parity ✅ Complete

All features from the legacy SPA now exist in the Next.js app:

- **Content**: All 20 lessons with topics, flashcards, scenarios, and knowledge checks
- **Study modes**: Learn, Practice, Review, Flashcards, Summary
- **Labs**: Docker-based lab environments via LabView component
- **Progress**: Full tracking with mastery analytics and backup/restore
- **UX**: Theme support, keyboard navigation, responsive design

### Phase 2: Quality Improvements ✅ Complete

Enhancements beyond the legacy SPA:

- **TypeScript**: Full type safety across the frontend
- **Error Boundaries**: Graceful error handling instead of silent failures
- **Component Architecture**: Reusable, well-separated components
- **State Management**: StudyProvider with atomic updates and persistence
- **Accessibility**: ARIA labels, skip links, keyboard shortcuts
- **Performance**: Next.js App Router with server components where applicable

### Phase 3: Legacy SPA Deprecation 🔄 In Progress

#### Steps to Retire the Legacy SPA

1. **Redirect legacy SPA URL** — Update `app.js` to redirect `/study/` to `/` (Next.js app root)
2. **Remove static file serving** — Remove the `express.static()` call for `content/study-spa/`
3. **Archive legacy content** — Move `content/study-spa/` to `archive/legacy-spa/` for reference
4. **Update Docker Compose** — Remove any references to the legacy SPA
5. **Update documentation** — Remove legacy SPA references from ARCHITECTURE.md and README.md

#### Recommended Timeline

| Action | Priority | Timeline |
|--------|----------|----------|
| Add redirect from `/study/` to `/` | High | Immediate |
| Archive `content/study-spa/` | Medium | After redirect is verified |
| Remove static file serving | Medium | After archive |
| Update documentation | Low | Final cleanup |

## Content Architecture

### Next.js Content Layer

The Next.js app uses a **JSON-based content layer** that is portable and version-controllable:

```
src/content/
├── course.json          # Course manifest (title, domains, exam info)
├── sources.json         # Source references for verification
├── labs.json            # Lab definitions
├── exam-bank.json       # Practice exam questions
├── cases.json           # Case studies
├── kql/                 # KQL exercises, examples, dataset
└── lessons/             # 20 lesson JSON files
    ├── d1-a-*.json      # Domain 1, group A lessons
    ├── d1-b-*.json      # Domain 1, group B lessons
    └── ...
```

Each lesson JSON contains:
- **Overview**: Introductory blocks
- **Topics**: Detailed content with blocks (paragraphs, lists, code, tables, notes)
- **Hands-on**: Practical exercises
- **Scenarios**: Real-world situations
- **Flashcards**: Q&A pairs for memorization
- **Knowledge Check**: Assessment questions
- **Summary**: Key takeaways
- **References**: Source links

### Content vs. Legacy SPA Data

| Data Type | Legacy SPA | Next.js |
|-----------|-----------|---------|
| Lesson content | Inline JS objects in `index.html` | JSON files in `src/content/lessons/` |
| Flashcards | Inline JS arrays | JSON within lesson files |
| Questions | `quiz_data.js` | `exam-bank.json` + lesson knowledge checks |
| Labs | `labs.js` | `labs.json` |
| Explanations | `explanations.js` | Embedded in question JSON |

## Technical Comparison

| Aspect | Legacy SPA | Next.js App |
|--------|-----------|-------------|
| Framework | Vanilla JS | React 14 + Next.js 14 |
| Language | JavaScript | TypeScript |
| Routing | Hash-based manual routing | Next.js App Router (file-based) |
| State | Global variables | React Context + localStorage |
| Styling | Inline CSS (~2000 lines) | CSS modules with design tokens |
| Build | None (static HTML) | Next.js build pipeline |
| Hydration | N/A | Client-side React hydration |
| SEO | Poor | Server-rendered metadata |
| Bundle size | ~6500 lines single file | Code-split by route |
| Developer experience | Monolithic file | Modular components with types |

## Risk Assessment

### Low Risk
- **Content loss**: Next.js content is JSON-based and version-controlled; legacy content is already migrated
- **Feature regression**: All legacy features have Next.js equivalents
- **User disruption**: Redirect from `/study/` to `/` is seamless

### Medium Risk
- **Docker lab integration**: Lab orchestrator communicates via HTTP; both frontends use the same API
- **AI assistant**: Both frontends use the same server-side proxy endpoints

### Mitigation
- Keep `content/study-spa/` archived for at least 6 months after deprecation
- Monitor error rates after redirect deployment
- Provide clear migration path in documentation

## Checklist for Full Deprecation

- [ ] Verify all legacy SPA features have Next.js equivalents
- [ ] Add URL redirect from `/study/` to `/`
- [ ] Archive `content/study-spa/` to `archive/legacy-spa/`
- [ ] Remove `express.static()` for legacy SPA from `app.js`
- [ ] Update `docker-compose.yml` if it references legacy SPA
- [ ] Update `docs/ARCHITECTURE.md` to reflect single frontend
- [ ] Update `README.md` setup instructions
- [ ] Remove legacy SPA content files (`quiz_data.js`, `labs.js`, etc.) if not used by Next.js
- [ ] Announce deprecation in `CHANGELOG.md`

## References

- **Architecture Documentation**: `docs/ARCHITECTURE.md`
- **Build New Course Guide**: `docs/BUILD_NEW_COURSE.md`
- **Next.js App Structure**: `src/` directory
- **Legacy SPA Archive**: `content/study-spa/` (to be moved)
