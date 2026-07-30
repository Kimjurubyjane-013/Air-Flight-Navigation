import { useState } from "react";
import "./App.css";
import { AIRPORTS } from "./data/airports";
import { calculateFlight } from "./lib/flightCalculator";
import SectionHeader from "./components/SectionHeader";
import StatChip from "./components/StatChip";
import VectorVisualization from "./components/VectorVisualization";

// =============================================
// Design Tokens
// (single source of truth for the theme -
// change a color here and it updates
// everywhere it is used)
// =============================================

const COLORS = {
  accentBlue: "#5b7fff",
  accentPurple: "#a06bff",
  success: "#34d399",
  warning: "#fbbf24",
  danger: "#f87171",
};

const AIRPORT_NAMES = Object.keys(AIRPORTS);

function formatVector(vector) {
  const clean = (n) => (Math.abs(n) < 0.000001 ? 0 : n);

  const x = clean(vector[0]).toFixed(2);
  const y = clean(vector[1]).toFixed(2);
  const z = clean(vector[2]).toFixed(2);

  return (
    `X (East-West):    ${x} km/h\n` +
    `Y (North-South):  ${y} km/h\n` +
    `Z (Vertical):     ${z} km/h`
  );
}

function buildOutput({
  departureName,
  destinationName,
  departure,
  destination,
  result,
  aircraftSpeed,
  windSpeed,
  windDirection,
  climbRate,
  profileLabel,
}) {
  const aircraftVector = formatVector(result.aircraftVelocity);
  const windVector = formatVector(result.windVelocity);
  const groundVector = formatVector(result.groundVelocity);

  const [aircraft, wind, ground] = [
    result.aircraftVelocity,
    result.windVelocity,
    result.groundVelocity,
  ];

  const rule =
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";

  return `
FLIGHT SUMMARY
${rule}

Departure:
${departureName} (${departure.code})

Destination:
${destinationName} (${destination.code})


NAVIGATION
${rule}

Flight Distance:
${result.distance.toFixed(2)} km

Flight Bearing:
${result.bearing.toFixed(2)}\u00b0


SPEED
${rule}

Aircraft Speed:
${aircraftSpeed} km/h

Wind Speed:
${windSpeed} km/h

Ground Speed:
${result.groundSpeed.toFixed(2)} km/h


WIND DIRECTION
${rule}

Wind Direction (FROM):
${windDirection}\u00b0

Wind Direction (TOWARD):
${result.windTowardDirection}\u00b0


FLIGHT PROFILE
${rule}

Climb/Descent Rate:
${climbRate} km/h
(${profileLabel})

Horizontal Ground Speed:
${result.horizontalGroundSpeed.toFixed(2)} km/h

3D Ground Speed (|Vg|):
${result.groundSpeed.toFixed(2)} km/h


SPACE VECTORS
${rule}

Aircraft Velocity Vector:

${aircraftVector}


Wind Velocity Vector:

${windVector}


Ground Velocity Vector:

${groundVector}


VECTOR EQUATION
${rule}

Vg = Va + Vw


X COMPONENT:

${aircraft[0].toFixed(2)}
+
${wind[0].toFixed(2)}
=
${ground[0].toFixed(2)}


Y COMPONENT:

${aircraft[1].toFixed(2)}
+
${wind[1].toFixed(2)}
=
${ground[1].toFixed(2)}


Z COMPONENT:

${aircraft[2].toFixed(2)}
+
${wind[2].toFixed(2)}
=
${ground[2].toFixed(2)}


ESTIMATED FLIGHT TIME
${rule}

${result.formattedFlightTime}
`;
}

export default function App() {
  const [departureName, setDepartureName] = useState(
    "Yangon International Airport"
  );
  const [destinationName, setDestinationName] = useState(
    "Suvarnabhumi Airport"
  );
  const [aircraftSpeed, setAircraftSpeed] = useState("800");
  const [windSpeed, setWindSpeed] = useState("50");
  const [windDirection, setWindDirection] = useState("180");
  const [climbRate, setClimbRate] = useState("0");

  const [result, setResult] = useState(null);
  const [outputText, setOutputText] = useState("");
  const [profile, setProfile] = useState(null); // { label, color }
  const [errorMessage, setErrorMessage] = useState(null);

  function calculate() {
    try {
      setErrorMessage(null);

      // Validate Airports
      if (!AIRPORTS[departureName]) {
        throw new Error("Please select a valid departure airport.");
      }

      if (!AIRPORTS[destinationName]) {
        throw new Error("Please select a valid destination airport.");
      }

      if (departureName === destinationName) {
        throw new Error(
          "Departure and destination cannot be the same airport."
        );
      }

      const departure = AIRPORTS[departureName];
      const destination = AIRPORTS[destinationName];

      // Get / Validate User Input
      const speed = parseFloat(aircraftSpeed);
      const wSpeed = parseFloat(windSpeed);
      const wDirection = parseFloat(windDirection);
      const cRate = parseFloat(climbRate);

      if (
        Number.isNaN(speed) ||
        Number.isNaN(wSpeed) ||
        Number.isNaN(wDirection) ||
        Number.isNaN(cRate)
      ) {
        throw new Error("Please enter valid numbers in every field.");
      }

      if (speed <= 0) {
        throw new Error("Aircraft speed must be greater than 0.");
      }

      if (wSpeed < 0) {
        throw new Error("Wind speed cannot be negative.");
      }

      if (!(wDirection >= 0 && wDirection <= 360)) {
        throw new Error("Wind direction must be between 0 and 360.");
      }

      // Calculate Flight
      const calcResult = calculateFlight(
        departure,
        destination,
        speed,
        wSpeed,
        wDirection,
        cRate
      );

      // Flight Profile Label + Pill Color
      let profileLabel;
      let pillColor;

      if (cRate > 0) {
        profileLabel = "Climbing";
        pillColor = COLORS.success;
      } else if (cRate < 0) {
        profileLabel = "Descending";
        pillColor = COLORS.warning;
      } else {
        profileLabel = "Level Flight";
        pillColor = COLORS.accentBlue;
      }

      setProfile({ label: profileLabel, color: pillColor });
      setResult(calcResult);

      setOutputText(
        buildOutput({
          departureName,
          destinationName,
          departure,
          destination,
          result: calcResult,
          aircraftSpeed: speed,
          windSpeed: wSpeed,
          windDirection: wDirection,
          climbRate: cRate,
          profileLabel,
        })
      );
    } catch (error) {
      setErrorMessage(error.message);
    }
  }

  function reset() {
    setResult(null);
    setOutputText("");
    setProfile(null);
    setErrorMessage(null);
  }

  return (
    <div className="app">
      {/* ========================================= */}
      {/* Header */}
      {/* ========================================= */}

      <header className="header">
        <h1 className="header__title">&#9992;&nbsp; AIR FLIGHT NAVIGATION</h1>
        <p className="header__subtitle">
          Application of Space Vectors in Air Flight Navigation
        </p>

        <div className="accent-bar">
          <div className="accent-bar__half accent-bar__half--blue" />
          <div className="accent-bar__half accent-bar__half--purple" />
        </div>
      </header>

      {/* ========================================= */}
      {/* Main Frame */}
      {/* ========================================= */}

      <div className="main-frame">
        {/* ========================================= */}
        {/* LEFT PANEL (card) */}
        {/* ========================================= */}

        <div className="card input-card">
          <SectionHeader
            text="FLIGHT INFORMATION"
            accentColor={COLORS.accentBlue}
          />

          <div className="field-area" style={{ marginTop: 15 }}>
            <div className="field-group">
              <label className="field-label">Departure Airport</label>
              <select
                className="field-select"
                value={departureName}
                onChange={(e) => setDepartureName(e.target.value)}
              >
                {AIRPORT_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label">Destination Airport</label>
              <select
                className="field-select"
                value={destinationName}
                onChange={(e) => setDestinationName(e.target.value)}
              >
                {AIRPORT_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label">Aircraft Speed (km/h)</label>
              <input
                className="field-input"
                type="text"
                placeholder="Example: 800"
                value={aircraftSpeed}
                onChange={(e) => setAircraftSpeed(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label">Wind Speed (km/h)</label>
              <input
                className="field-input"
                type="text"
                placeholder="Example: 50"
                value={windSpeed}
                onChange={(e) => setWindSpeed(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label">
                Wind Direction (FROM, degrees)
              </label>
              <input
                className="field-input"
                type="text"
                placeholder="Example: 180"
                value={windDirection}
                onChange={(e) => setWindDirection(e.target.value)}
              />
            </div>

            <div className="field-group" style={{ marginBottom: 4 }}>
              <label className="field-label">
                Climb/Descent Rate (km/h)
              </label>
              <input
                className="field-input"
                type="text"
                placeholder="0 = level, negative = descending"
                value={climbRate}
                onChange={(e) => setClimbRate(e.target.value)}
              />
            </div>

            {errorMessage && (
              <div
                style={{
                  marginTop: 12,
                  padding: "10px 12px",
                  borderRadius: 8,
                  fontSize: 14,
                  background: "rgba(248, 113, 113, 0.12)",
                  border: `1px solid ${COLORS.danger}`,
                  color: COLORS.danger,
                }}
              >
                {errorMessage}
              </div>
            )}
          </div>

          <div className="button-area">
            <button className="btn btn--primary" onClick={calculate}>
              CALCULATE FLIGHT
            </button>
            <button className="btn btn--outline" onClick={reset}>
              RESET
            </button>
          </div>
        </div>

        {/* ========================================= */}
        {/* RIGHT SIDE */}
        {/* ========================================= */}

        <div className="right-frame">
          {/* ========================================= */}
          {/* RESULTS CARD */}
          {/* ========================================= */}

          <div className="card results-card">
            <div className="results-header-row">
              <SectionHeader
                text="FLIGHT CALCULATION RESULTS"
                accentColor={COLORS.accentBlue}
              />

              {profile && (
                <span
                  className="profile-pill"
                  style={{ background: profile.color }}
                >
                  {profile.label.toUpperCase()}
                </span>
              )}
            </div>

            <div className="stats-row">
              <StatChip
                label="DISTANCE"
                accentColor={COLORS.accentBlue}
                value={result ? `${result.distance.toFixed(0)} km` : "\u2014"}
              />
              <StatChip
                label="GROUND SPEED"
                accentColor={COLORS.accentPurple}
                value={
                  result
                    ? `${result.horizontalGroundSpeed.toFixed(0)} km/h`
                    : "\u2014"
                }
              />
              <StatChip
                label="FLIGHT TIME"
                accentColor={COLORS.success}
                value={result ? result.formattedFlightTime : "\u2014"}
              />
              <StatChip
                label="BEARING"
                accentColor={COLORS.warning}
                value={result ? `${result.bearing.toFixed(0)}\u00b0` : "\u2014"}
              />
            </div>

            {outputText ? (
              <pre className="result-text">{outputText.trim()}</pre>
            ) : (
              <div className="result-text result-text--empty">
                Enter flight information and click "CALCULATE FLIGHT" to see
                results.
              </div>
            )}
          </div>

          {/* ========================================= */}
          {/* VISUALIZATION CARD */}
          {/* ========================================= */}

          <div className="card viz-card">
            <div className="viz-header-row">
              <SectionHeader
                text="3D SPACE VECTOR VISUALIZATION"
                accentColor={COLORS.accentPurple}
              />
              <span className="viz-pill">DRAG TO ROTATE</span>
            </div>

            <div className="viz-frame">
              {result ? (
                <VectorVisualization
                  aircraftVector={result.aircraftVelocity}
                  windVector={result.windVelocity}
                  groundVector={result.groundVelocity}
                />
              ) : (
                <div className="viz-placeholder">
                  {
                    "3D Vector Visualization\n\nEnter flight information\nand click 'CALCULATE FLIGHT'."
                  }
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
