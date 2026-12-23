/**
 * ============================================================================
 *  UNIFORM LUCIDE SVG ICON SYSTEM (stroke-width="2", ZERO innerHTML, ZERO EMOJI)
 *  - Every icon built via document.createElementNS for strict XSS safety
 *  - Consistent 24x24 viewBox, round caps/joins, currentColor inheritance
 * ============================================================================
 */

(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  // Each icon is an array of [tag, attrs] primitives following Lucide 24x24 paths
  const ICON_DEFS = {
    "shield": [
      ["path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }]
    ],
    "shield-check": [
      ["path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }],
      ["path", { d: "m9 12 2 2 4-4" }]
    ],
    "shield-alert": [
      ["path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }],
      ["path", { d: "M12 8v4" }],
      ["path", { d: "M12 16h.01" }]
    ],
    "shield-off": [
      ["path", { d: "M19.69 14a6.9 6.9 0 0 0 .31-2V5l-8-3-3.16 1.18" }],
      ["path", { d: "M4.73 4.73 4 5v7c0 6 8 10 8 10a20.29 20.29 0 0 0 5.62-4.38" }],
      ["line", { x1: "2", y1: "2", x2: "22", y2: "22" }]
    ],
    "lock": [
      ["rect", { x: "3", y: "11", width: "18", height: "11", rx: "2", ry: "2" }],
      ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4" }]
    ],
    "unlock": [
      ["rect", { x: "3", y: "11", width: "18", height: "11", rx: "2", ry: "2" }],
      ["path", { d: "M7 11V7a5 5 0 0 1 9.9-1" }]
    ],
    "key": [
      ["circle", { cx: "7.5", cy: "15.5", r: "5.5" }],
      ["path", { d: "m21 2-9.6 9.6" }],
      ["path", { d: "m15.5 7.5 3 3L22 7l-3-3" }]
    ],
    "clock": [
      ["circle", { cx: "12", cy: "12", r: "10" }],
      ["polyline", { points: "12 6 12 12 16 14" }]
    ],
    "volume-2": [
      ["polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }],
      ["path", { d: "M15.54 8.46a5 5 0 0 1 0 7.07" }],
      ["path", { d: "M19.07 4.93a10 10 0 0 1 0 14.14" }]
    ],
    "volume-x": [
      ["polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }],
      ["line", { x1: "22", y1: "9", x2: "16", y2: "15" }],
      ["line", { x1: "16", y1: "9", x2: "22", y2: "15" }]
    ],
    "sliders": [
      ["line", { x1: "4", y1: "21", x2: "4", y2: "14" }],
      ["line", { x1: "4", y1: "10", x2: "4", y2: "3" }],
      ["line", { x1: "12", y1: "21", x2: "12", y2: "12" }],
      ["line", { x1: "12", y1: "8", x2: "12", y2: "3" }],
      ["line", { x1: "20", y1: "21", x2: "20", y2: "16" }],
      ["line", { x1: "20", y1: "12", x2: "20", y2: "3" }],
      ["line", { x1: "1", y1: "14", x2: "7", y2: "14" }],
      ["line", { x1: "9", y1: "8", x2: "15", y2: "8" }],
      ["line", { x1: "17", y1: "16", x2: "23", y2: "16" }]
    ],
    "gamepad": [
      ["line", { x1: "6", y1: "12", x2: "10", y2: "12" }],
      ["line", { x1: "8", y1: "10", x2: "8", y2: "14" }],
      ["line", { x1: "15", y1: "13", x2: "15.01", y2: "13" }],
      ["line", { x1: "18", y1: "11", x2: "18.01", y2: "11" }],
      ["rect", { x: "2", y: "6", width: "20", height: "12", rx: "2" }]
    ],
    "server": [
      ["rect", { x: "2", y: "2", width: "20", height: "8", rx: "2", ry: "2" }],
      ["rect", { x: "2", y: "14", width: "20", height: "8", rx: "2", ry: "2" }],
      ["line", { x1: "6", y1: "6", x2: "6.01", y2: "6" }],
      ["line", { x1: "6", y1: "18", x2: "6.01", y2: "18" }]
    ],
    "cloud": [
      ["path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" }]
    ],
    "hard-drive": [
      ["line", { x1: "22", y1: "12", x2: "2", y2: "12" }],
      ["path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" }],
      ["line", { x1: "6", y1: "16", x2: "6.01", y2: "16" }],
      ["line", { x1: "10", y1: "16", x2: "10.01", y2: "16" }]
    ],
    "flame": [
      ["path", { d: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" }]
    ],
    "fingerprint": [
      ["path", { d: "M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4" }],
      ["path", { d: "M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2" }],
      ["path", { d: "M17.29 21.02c.12-.6.43-2.3.5-3.02" }],
      ["path", { d: "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" }],
      ["path", { d: "M8.65 22c.21-.66.45-1.32.57-2" }],
      ["path", { d: "M14 13.12c0 2.38 0 6.38-1 8.88" }],
      ["path", { d: "M2 16h.01" }],
      ["path", { d: "M21.8 16c.2-2 .131-5.354 0-6" }],
      ["path", { d: "M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2" }]
    ],
    "trophy": [
      ["path", { d: "M6 9H4.5a2.5 2.5 0 0 1 0-5H6" }],
      ["path", { d: "M18 9h1.5a2.5 2.5 0 0 0 0-5H18" }],
      ["path", { d: "M4 22h16" }],
      ["path", { d: "M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" }],
      ["path", { d: "M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" }],
      ["path", { d: "M18 2H6v7a6 6 0 0 0 12 0V2Z" }]
    ],
    "award": [
      ["circle", { cx: "12", cy: "8", r: "6" }],
      ["path", { d: "M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" }]
    ],
    "alert-triangle": [
      ["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" }],
      ["line", { x1: "12", y1: "9", x2: "12", y2: "13" }],
      ["line", { x1: "12", y1: "17", x2: "12.01", y2: "17" }]
    ],
    "alert-octagon": [
      ["polygon", { points: "7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" }],
      ["line", { x1: "12", y1: "8", x2: "12", y2: "12" }],
      ["line", { x1: "12", y1: "16", x2: "12.01", y2: "16" }]
    ],
    "check-circle": [
      ["path", { d: "M22 11.08V12a10 10 0 1 1-5.93-9.14" }],
      ["polyline", { points: "22 4 12 14.01 9 11.01" }]
    ],
    "check": [
      ["polyline", { points: "20 6 9 17 4 12" }]
    ],
    "x": [
      ["line", { x1: "18", y1: "6", x2: "6", y2: "18" }],
      ["line", { x1: "6", y1: "6", x2: "18", y2: "18" }]
    ],
    "x-circle": [
      ["circle", { cx: "12", cy: "12", r: "10" }],
      ["line", { x1: "15", y1: "9", x2: "9", y2: "15" }],
      ["line", { x1: "9", y1: "9", x2: "15", y2: "15" }]
    ],
    "trash": [
      ["polyline", { points: "3 6 5 6 21 6" }],
      ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
    ],
    "smartphone": [
      ["rect", { x: "5", y: "2", width: "14", height: "20", rx: "2", ry: "2" }],
      ["line", { x1: "12", y1: "18", x2: "12.01", y2: "18" }]
    ],
    "mail": [
      ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }],
      ["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" }]
    ],
    "message-square": [
      ["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }]
    ],
    "folder": [
      ["path", { d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" }]
    ],
    "file-text": [
      ["path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }],
      ["polyline", { points: "14 2 14 8 20 8" }],
      ["line", { x1: "16", y1: "13", x2: "8", y2: "13" }],
      ["line", { x1: "16", y1: "17", x2: "8", y2: "17" }],
      ["polyline", { points: "10 9 9 9 8 9" }]
    ],
    "search": [
      ["circle", { cx: "11", cy: "11", r: "8" }],
      ["line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" }]
    ],
    "code": [
      ["polyline", { points: "16 18 22 12 16 6" }],
      ["polyline", { points: "8 6 2 12 8 18" }]
    ],
    "git-branch": [
      ["line", { x1: "6", y1: "3", x2: "6", y2: "15" }],
      ["circle", { cx: "18", cy: "6", r: "3" }],
      ["circle", { cx: "6", cy: "18", r: "3" }],
      ["path", { d: "M18 9a9 9 0 0 1-9 9" }]
    ],
    "rocket": [
      ["path", { d: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" }],
      ["path", { d: "m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" }],
      ["path", { d: "M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" }],
      ["path", { d: "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" }]
    ],
    "network": [
      ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1" }],
      ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1" }],
      ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1" }],
      ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" }],
      ["path", { d: "M12 12V8" }]
    ],
    "clipboard-check": [
      ["rect", { x: "8", y: "2", width: "8", height: "4", rx: "1", ry: "1" }],
      ["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }],
      ["path", { d: "m9 14 2 2 4-4" }]
    ],
    "zap": [
      ["polygon", { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" }]
    ],
    "user-check": [
      ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
      ["circle", { cx: "9", cy: "7", r: "4" }],
      ["polyline", { points: "16 11 18 13 22 9" }]
    ],
    "users": [
      ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
      ["circle", { cx: "9", cy: "7", r: "4" }],
      ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87" }],
      ["path", { d: "M16 3.13a4 4 0 0 1 0 7.75" }]
    ],
    "building": [
      ["rect", { x: "4", y: "2", width: "16", height: "20", rx: "2", ry: "2" }],
      ["path", { d: "M9 22v-4h6v4" }],
      ["path", { d: "M8 6h.01" }],
      ["path", { d: "M16 6h.01" }],
      ["path", { d: "M12 6h.01" }],
      ["path", { d: "M12 10h.01" }],
      ["path", { d: "M12 14h.01" }],
      ["path", { d: "M16 10h.01" }],
      ["path", { d: "M16 14h.01" }],
      ["path", { d: "M8 10h.01" }],
      ["path", { d: "M8 14h.01" }]
    ],
    "landmark": [
      ["line", { x1: "3", y1: "22", x2: "21", y2: "22" }],
      ["line", { x1: "6", y1: "18", x2: "6", y2: "11" }],
      ["line", { x1: "10", y1: "18", x2: "10", y2: "11" }],
      ["line", { x1: "14", y1: "18", x2: "14", y2: "11" }],
      ["line", { x1: "18", y1: "18", x2: "18", y2: "11" }],
      ["polygon", { points: "12 2 20 7 4 7" }]
    ],
    "plus": [
      ["line", { x1: "12", y1: "5", x2: "12", y2: "19" }],
      ["line", { x1: "5", y1: "12", x2: "19", y2: "12" }]
    ],
    "play": [
      ["polygon", { points: "5 3 19 12 5 21 5 3" }]
    ],
    "eye": [
      ["path", { d: "M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" }],
      ["circle", { cx: "12", cy: "12", r: "3" }]
    ],
    "skip-forward": [
      ["polygon", { points: "5 4 15 12 5 20 5 4" }],
      ["line", { x1: "19", y1: "5", x2: "19", y2: "19" }]
    ],
    "flag": [
      ["path", { d: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" }],
      ["line", { x1: "4", y1: "22", x2: "4", y2: "15" }]
    ],
    "copy": [
      ["rect", { x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" }],
      ["path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }]
    ],
    "external-link": [
      ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }],
      ["polyline", { points: "15 3 21 3 21 9" }],
      ["line", { x1: "10", y1: "14", x2: "21", y2: "3" }]
    ],
    "arrow-right": [
      ["line", { x1: "5", y1: "12", x2: "19", y2: "12" }],
      ["polyline", { points: "12 5 19 12 12 19" }]
    ],
    "arrow-down": [
      ["line", { x1: "12", y1: "5", x2: "12", y2: "19" }],
      ["polyline", { points: "19 12 12 19 5 12" }]
    ],
    "arrow-left-right": [
      ["polyline", { points: "17 2 21 6 17 10" }],
      ["path", { d: "M3 6h18" }],
      ["polyline", { points: "7 22 3 18 7 14" }],
      ["path", { d: "M21 18H3" }]
    ],
    "radio": [
      ["path", { d: "M4.9 19.1C1 15.2 1 8.8 4.9 4.9" }],
      ["path", { d: "M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" }],
      ["circle", { cx: "12", cy: "12", r: "2" }],
      ["path", { d: "M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" }],
      ["path", { d: "M19.1 4.9C23 8.8 23 15.1 19.1 19" }]
    ],
    "log-out": [
      ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }],
      ["polyline", { points: "16 17 21 12 16 7" }],
      ["line", { x1: "21", y1: "12", x2: "9", y2: "12" }]
    ],
    "package": [
      ["path", { d: "m16.5 9.4-9-5.19" }],
      ["path", { d: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" }],
      ["polyline", { points: "3.27 6.96 12 12.01 20.73 6.96" }],
      ["line", { x1: "12", y1: "22.08", x2: "12", y2: "12" }]
    ],
    "handshake": [
      ["path", { d: "m11 17 2 2a1 1 0 1 0 3-3" }],
      ["path", { d: "m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" }],
      ["path", { d: "m21 3 1 11h-2" }],
      ["path", { d: "M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" }],
      ["path", { d: "M3 4h8" }]
    ],
    "bar-chart": [
      ["line", { x1: "18", y1: "20", x2: "18", y2: "10" }],
      ["line", { x1: "12", y1: "20", x2: "12", y2: "4" }],
      ["line", { x1: "6", y1: "20", x2: "6", y2: "14" }]
    ],
    "flask": [
      ["path", { d: "M9 3h6" }],
      ["path", { d: "M10 9V3" }],
      ["path", { d: "M14 9V3" }],
      ["path", { d: "M10 9 4.72 18.14A2 2 0 0 0 6.45 21h11.1a2 2 0 0 0 1.73-2.86L14 9Z" }]
    ],
    "layers": [
      ["polygon", { points: "12 2 2 7 12 12 22 7 12 2" }],
      ["polyline", { points: "2 17 12 22 22 17" }],
      ["polyline", { points: "2 12 12 17 22 12" }]
    ],
    "sun": [
      ["circle", { cx: "12", cy: "12", r: "4" }],
      ["path", { d: "M12 2v2" }],
      ["path", { d: "M12 20v2" }],
      ["path", { d: "m4.93 4.93 1.41 1.41" }],
      ["path", { d: "m17.66 17.66 1.41 1.41" }],
      ["path", { d: "M2 12h2" }],
      ["path", { d: "M20 12h2" }],
      ["path", { d: "m6.34 17.66-1.41 1.41" }],
      ["path", { d: "m19.07 4.93-1.41 1.41" }]
    ],
    "moon": [
      ["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" }]
    ],
    "minus": [
      ["line", { x1: "5", y1: "12", x2: "19", y2: "12" }]
    ],
    "rotate-ccw": [
      ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
      ["path", { d: "M3 3v5h5" }]
    ],
    "move": [
      ["polyline", { points: "5 9 2 12 5 15" }],
      ["polyline", { points: "9 5 12 2 15 5" }],
      ["polyline", { points: "15 19 12 22 9 19" }],
      ["polyline", { points: "19 9 22 12 19 15" }],
      ["line", { x1: "2", y1: "12", x2: "22", y2: "12" }],
      ["line", { x1: "12", y1: "2", x2: "12", y2: "22" }]
    ],
    "cpu": [
      ["rect", { x: "4", y: "4", width: "16", height: "16", rx: "2" }],
      ["rect", { x: "9", y: "9", width: "6", height: "6" }],
      ["path", { d: "M15 2v2" }],
      ["path", { d: "M15 20v2" }],
      ["path", { d: "M2 15h2" }],
      ["path", { d: "M2 9h2" }],
      ["path", { d: "M20 15h2" }],
      ["path", { d: "M20 9h2" }],
      ["path", { d: "M9 2v2" }],
      ["path", { d: "M9 20v2" }]
    ],
    "shopping-bag": [
      ["path", { d: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" }],
      ["line", { x1: "3", y1: "6", x2: "21", y2: "6" }],
      ["path", { d: "M16 10a4 4 0 0 1-8 0" }]
    ],
    "heart-pulse": [
      ["path", { d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" }],
      ["path", { d: "M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" }]
    ],
    "avatar-sentinel": [
      ["circle", { cx: "12", cy: "8", r: "4" }],
      ["path", { d: "M5 20a7 7 0 0 1 14 0" }],
      ["path", { d: "M9 8h6" }],
      ["path", { d: "m12 14 2 2-2 2-2-2 2-2Z" }]
    ],
    "avatar-analyst": [
      ["circle", { cx: "12", cy: "8", r: "4" }],
      ["path", { d: "M4 20a8 8 0 0 1 16 0" }],
      ["path", { d: "M6 9V8a6 6 0 0 1 12 0v1" }],
      ["line", { x1: "18", y1: "9", x2: "18", y2: "12" }],
      ["line", { x1: "6", y1: "9", x2: "6", y2: "12" }]
    ],
    "avatar-guardian": [
      ["path", { d: "M12 2 5 5v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V5l-7-3Z" }],
      ["circle", { cx: "12", cy: "9.5", r: "2.3" }],
      ["path", { d: "M8.8 15a4 4 0 0 1 6.4 0" }]
    ],
    "avatar-auditor": [
      ["circle", { cx: "12", cy: "8", r: "3.8" }],
      ["path", { d: "M5 20a7 7 0 0 1 14 0" }],
      ["rect", { x: "8.2", y: "6.8", width: "3", height: "2.2", rx: "0.7" }],
      ["rect", { x: "12.8", y: "6.8", width: "3", height: "2.2", rx: "0.7" }],
      ["line", { x1: "11.2", y1: "7.8", x2: "12.8", y2: "7.8" }]
    ]
  };

  const COMPANY_PRESETS = {
    finans: { id: "finans", label: "Finans", icon: "landmark" },
    teknoloji: { id: "teknoloji", label: "Teknoloji", icon: "cpu" },
    eticaret: { id: "eticaret", label: "E-Ticaret", icon: "shopping-bag" },
    saglik: { id: "saglik", label: "Sağlık", icon: "heart-pulse" }
  };

  const AVATAR_PRESETS = {
    "avatar-sentinel": { id: "avatar-sentinel", label: "Kalkan", icon: "avatar-sentinel" },
    "avatar-analyst": { id: "avatar-analyst", label: "Analist", icon: "avatar-analyst" },
    "avatar-guardian": { id: "avatar-guardian", label: "Muhafız", icon: "avatar-guardian" },
    "avatar-auditor": { id: "avatar-auditor", label: "Denetçi", icon: "avatar-auditor" }
  };

  function createIcon(name, size = 18, extraClass = "") {
    const def = ICON_DEFS[name] || ICON_DEFS["shield"];
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", extraClass ? `ui-icon ${extraClass}` : "ui-icon");

    for (const [tag, attrs] of def) {
      const child = document.createElementNS(SVG_NS, tag);
      for (const k of Object.keys(attrs)) {
        child.setAttribute(k, String(attrs[k]));
      }
      svg.appendChild(child);
    }
    return svg;
  }

  function setIconSlot(container, name, size = 18, extraClass = "") {
    if (!container) return;
    while (container.firstChild) container.removeChild(container.firstChild);
    container.appendChild(createIcon(name, size, extraClass));
  }

  function hydrateIcons(root = document) {
    const nodes = root.querySelectorAll("[data-icon]");
    nodes.forEach((node) => {
      const name = node.getAttribute("data-icon");
      const size = Number(node.getAttribute("data-icon-size")) || 18;
      setIconSlot(node, name, size);
    });
  }

  window.IconSystem = {
    createIcon,
    setIconSlot,
    hydrateIcons,
    ICON_DEFS,
    COMPANY_PRESETS,
    AVATAR_PRESETS
  };
})();
