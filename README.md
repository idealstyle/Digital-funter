# IDEAL SOURCE

**Website:** [https://www.idealstyle.pk/](https://www.idealstyle.pk/)

**Intelligence for Everyone. Knowledge Without Borders.**

IDEAL SOURCE is an open-source AI assistant and agent-orchestration project designed to help people learn, research, plan, and solve everyday problems responsibly across languages and fields.

## Project Vision

Build an accessible, modular assistant that can support:

- Education and learning
- Research with source-aware answers and citations
- Everyday planning and practical guidance
- Business and entrepreneurship
- Agriculture, science, and technology
- Translation and multilingual communication
- General legal and health information (not a substitute for qualified professionals)

## Core Principles

1. **Accessibility:** approachable for users with different levels of technical knowledge.
2. **Evidence-aware answers:** distinguish reliable sources, uncertainty, and inference.
3. **Privacy:** minimize collection and retention of personal information.
4. **Safety and legality:** do not facilitate illegal activity, privacy invasion, or harmful conduct.
5. **Modularity:** build capabilities as independently testable components.
6. **Open development:** welcome transparent contributions and documentation.

## Planned Architecture

The initial architecture is exploratory and may evolve:

- **Frontend:** Next.js and TypeScript
- **API backend:** Python and FastAPI
- **Agent orchestration:** LangGraph
- **Database and authentication:** Supabase
- **Retrieval:** Qdrant or pgvector
- **Local model option:** Ollama
- **Search:** SearXNG
- **Development environment:** Docker
- **CI:** GitHub Actions

Open-source software and free tiers can reduce costs, but hosting, search, and model inference may still incur expenses. Local-first development will be prioritized where practical.

## Roadmap

- [ ] Define project scope, governance, and safety requirements
- [x] Establish repository documentation and contribution guidelines
- [x] Build a minimal API and chat interface prototype with local Ollama model integration
- [ ] Add research retrieval and source citations
- [ ] Add modular domain agents
- [ ] Add multilingual support
- [ ] Add tests, deployment guides, and community documentation

## Status

**Foundation prototype stage.** A responsive Next.js chat interface and FastAPI backend are in the repository. The MVP includes an Ollama local-model provider, starter phrase-based safety checks, tests, Docker scaffolding, and Windows installation docs. Research search/citations and specialized agents are not yet implemented. The code has not yet been run on the owner's machine. Contributions and constructive feedback are welcome.

## Local Setup\n\nFor beginner-friendly Windows instructions, see [docs/LOCAL_SETUP_WINDOWS.md](docs/LOCAL_SETUP_WINDOWS.md).\n\n## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting changes. For security concerns, see [SECURITY.md](SECURITY.md).

## License

Licensed under the Apache License 2.0. See [LICENSE](LICENSE).
\n\n## Complete Windows MVP Setup\n\nFollow [docs/COMPLETE_WINDOWS_INSTALL.md](docs/COMPLETE_WINDOWS_INSTALL.md) to install Python, Node.js, Ollama, download a local model, and launch both frontend and backend. See [docs/ROADMAP.md](docs/ROADMAP.md) for upcoming milestones.\n