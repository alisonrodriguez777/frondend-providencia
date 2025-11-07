# Details

Date : 2025-08-29 16:01:51

Directory c:\\MP_TG2_PROVIDENCIA\\providencia-frontend

Total : 48 files,  17414 codes, 147 comments, 669 blanks, all 18230 lines

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [.prettierignore](/.prettierignore) | Ignore | 6 | 0 | 1 | 7 |
| [.prettierrc.yaml](/.prettierrc.yaml) | YAML | 4 | 0 | 1 | 5 |
| [README.md](/README.md) | Markdown | 22 | 0 | 13 | 35 |
| [dev-app-update.yml](/dev-app-update.yml) | YAML | 3 | 0 | 1 | 4 |
| [electron-builder.yml](/electron-builder.yml) | YAML | 42 | 0 | 1 | 43 |
| [electron.vite.config.mjs](/electron.vite.config.mjs) | JavaScript | 19 | 0 | 2 | 21 |
| [eslint.config.mjs](/eslint.config.mjs) | JavaScript | 30 | 0 | 2 | 32 |
| [package-lock.json](/package-lock.json) | JSON | 11,672 | 0 | 1 | 11,673 |
| [package.json](/package.json) | JSON | 57 | 0 | 1 | 58 |
| [src/main/index.js](/src/main/index.js) | JavaScript | 42 | 12 | 17 | 71 |
| [src/preload/index.js](/src/preload/index.js) | JavaScript | 14 | 4 | 3 | 21 |
| [src/renderer/index.html](/src/renderer/index.html) | HTML | 11 | 0 | 3 | 14 |
| [src/renderer/src/App.css](/src/renderer/src/App.css) | PostCSS | 9 | 0 | 6 | 15 |
| [src/renderer/src/App.jsx](/src/renderer/src/App.jsx) | JavaScript JSX | 8 | 0 | 5 | 13 |
| [src/renderer/src/AppRoutes.jsx](/src/renderer/src/AppRoutes.jsx) | JavaScript JSX | 27 | 1 | 4 | 32 |
| [src/renderer/src/components/AdminUsuarios.jsx](/src/renderer/src/components/AdminUsuarios.jsx) | JavaScript JSX | 496 | 16 | 39 | 551 |
| [src/renderer/src/components/AuthContext.jsx](/src/renderer/src/components/AuthContext.jsx) | JavaScript JSX | 52 | 0 | 8 | 60 |
| [src/renderer/src/components/GeneradorReporte.jsx](/src/renderer/src/components/GeneradorReporte.jsx) | JavaScript JSX | 200 | 1 | 16 | 217 |
| [src/renderer/src/components/Home.jsx](/src/renderer/src/components/Home.jsx) | JavaScript JSX | 15 | 0 | 5 | 20 |
| [src/renderer/src/components/Login.jsx](/src/renderer/src/components/Login.jsx) | JavaScript JSX | 237 | 5 | 22 | 264 |
| [src/renderer/src/components/Navbar.jsx](/src/renderer/src/components/Navbar.jsx) | JavaScript JSX | 66 | 0 | 13 | 79 |
| [src/renderer/src/components/RegistrarPaciente.jsx](/src/renderer/src/components/RegistrarPaciente.jsx) | JavaScript JSX | 628 | 8 | 56 | 692 |
| [src/renderer/src/components/RegistrarSesion.jsx](/src/renderer/src/components/RegistrarSesion.jsx) | JavaScript JSX | 424 | 21 | 39 | 484 |
| [src/renderer/src/components/RegistrarSesion/DiagnosticoPanel.jsx](/src/renderer/src/components/RegistrarSesion/DiagnosticoPanel.jsx) | JavaScript JSX | 116 | 0 | 8 | 124 |
| [src/renderer/src/components/RegistrarSesion/PacienteSearch.jsx](/src/renderer/src/components/RegistrarSesion/PacienteSearch.jsx) | JavaScript JSX | 80 | 0 | 5 | 85 |
| [src/renderer/src/components/RegistrarSesion/SessionControls.jsx](/src/renderer/src/components/RegistrarSesion/SessionControls.jsx) | JavaScript JSX | 89 | 0 | 5 | 94 |
| [src/renderer/src/components/RegistrarSesion/SessionDetail.jsx](/src/renderer/src/components/RegistrarSesion/SessionDetail.jsx) | JavaScript JSX | 50 | 0 | 3 | 53 |
| [src/renderer/src/components/RegistrarSesion/alerts/ErrorAlert.jsx](/src/renderer/src/components/RegistrarSesion/alerts/ErrorAlert.jsx) | JavaScript JSX | 17 | 1 | 2 | 20 |
| [src/renderer/src/components/RegistrarSesion/alerts/SuccessAlert.jsx](/src/renderer/src/components/RegistrarSesion/alerts/SuccessAlert.jsx) | JavaScript JSX | 17 | 1 | 4 | 22 |
| [src/renderer/src/components/RegistrarSesion/dialogs/ConfirmationDialog.jsx](/src/renderer/src/components/RegistrarSesion/dialogs/ConfirmationDialog.jsx) | JavaScript JSX | 29 | 1 | 4 | 34 |
| [src/renderer/src/components/RegistrarSesion/index.jsx](/src/renderer/src/components/RegistrarSesion/index.jsx) | JavaScript JSX | 190 | 8 | 19 | 217 |
| [src/renderer/src/components/RegistrarSesion/useSessionLogic.js](/src/renderer/src/components/RegistrarSesion/useSessionLogic.js) | JavaScript | 262 | 5 | 38 | 305 |
| [src/renderer/src/components/TablaPacienteRespaldo.jsx](/src/renderer/src/components/TablaPacienteRespaldo.jsx) | JavaScript JSX | 405 | 5 | 90 | 500 |
| [src/renderer/src/components/Tablas.jsx](/src/renderer/src/components/Tablas.jsx) | JavaScript JSX | 314 | 10 | 43 | 367 |
| [src/renderer/src/components/TablePacientes.jsx](/src/renderer/src/components/TablePacientes.jsx) | JavaScript JSX | 645 | 24 | 67 | 736 |
| [src/renderer/src/components/TableSesiones.jsx](/src/renderer/src/components/TableSesiones.jsx) | JavaScript JSX | 244 | 3 | 23 | 270 |
| [src/renderer/src/components/VerSesion.jsx](/src/renderer/src/components/VerSesion.jsx) | JavaScript JSX | 553 | 7 | 29 | 589 |
| [src/renderer/src/components/useSpeechToText.jsx](/src/renderer/src/components/useSpeechToText.jsx) | JavaScript JSX | 139 | 12 | 27 | 178 |
| [src/renderer/src/index.css](/src/renderer/src/index.css) | PostCSS | 9 | 0 | 3 | 12 |
| [src/renderer/src/main.jsx](/src/renderer/src/main.jsx) | JavaScript JSX | 9 | 0 | 2 | 11 |
| [src/renderer/src/styles/AdminUsuarios.css](/src/renderer/src/styles/AdminUsuarios.css) | PostCSS | 0 | 0 | 1 | 1 |
| [src/renderer/src/styles/HomeStyles.css](/src/renderer/src/styles/HomeStyles.css) | PostCSS | 4 | 0 | 1 | 5 |
| [src/renderer/src/styles/Login.css](/src/renderer/src/styles/Login.css) | PostCSS | 7 | 0 | 1 | 8 |
| [src/renderer/src/styles/NavbarStyles.css](/src/renderer/src/styles/NavbarStyles.css) | PostCSS | 60 | 0 | 16 | 76 |
| [src/renderer/src/styles/RegistrarPaciente.css](/src/renderer/src/styles/RegistrarPaciente.css) | PostCSS | 0 | 0 | 1 | 1 |
| [src/renderer/src/styles/RegistrarSesion.css](/src/renderer/src/styles/RegistrarSesion.css) | PostCSS | 23 | 2 | 3 | 28 |
| [src/renderer/src/styles/TablasStyle.css](/src/renderer/src/styles/TablasStyle.css) | PostCSS | 16 | 0 | 4 | 20 |
| [src/renderer/src/styles/TablePaciente.css](/src/renderer/src/styles/TablePaciente.css) | PostCSS | 52 | 0 | 11 | 63 |

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)