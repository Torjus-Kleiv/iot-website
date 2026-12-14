# Office Security — copy deck

Voice: neutral engineer, short sentences, dry. No hype. Every claim is traceable to
the repo or the deck. Demo telemetry must be labelled simulated.

## Header

- Wordmark: `OFFICE SECURITY` / small `IOT · NODE 01`
- Links: `Intro` · `Problem` · `Materials` · `Methods` · `Results` · `Discussion` ·
  `Summary` · `Refs`
- Status: `● WATCHING`
- Mobile: `MENU`; the mobile nav adds `Deployment` (05) between Methods and Results.

## 00 Hero

Eyebrow:
`IOT & CYBER SECURITY · SELF-HOSTED DEPLOYMENT`

H1:
`OFFICE`
`SECURITY`

Deck:
"Three sensors on a Raspberry Pi. One TLS-only MQTT broker. A Docker stack on a laptop
that turns a quiet office into a live security feed."

Stats:
`03` sensors · `01` Raspberry Pi · `04` containers · `00` cloud services

Buttons:
`Trace the signal ↓` → #introduction
`Jump to the dashboard ↗` → #dashboard

Telemetry panel (label clearly: `SIMULATED FEED`):
- `🌡 TEMPERATURE` / `22 °C` / `−1.0 °C since last reading` / `measured 0 s ago`
- `▣ DOOR` / `OPEN` / `for 10 min 44 s` / `IR beam broken`
- `◉ BUTTON` / `2 d 0 h` / `last held 2026-10-14 18:46`
- Footer: "Illustrative values. The real Streamlit capture is in §06."

Scroll cue:
`SCROLL TO TRACE THE SIGNAL`

## Ticker

`SENSORS/OFFICE/TEMPERATURE ✳ SENSORS/OFFICE/DOOR ✳ SENSORS/OFFICE/BUTTON ✳ MQTTS :8883 ✳ QOS 2 ✳ TLS ✳ DOCKER ✳ MONGODB ✳ STREAMLIT`

Use `aria-hidden="true"` on the duplicated marquee track.

## 01 Introduction

Kicker: `01 / INTRODUCTION`
H2: "A small system with a long signal path."

Intro:
"Office Security is a self-hosted monitor for one room: three sensors on a Raspberry
Pi, one TLS-only MQTT broker, and a Docker stack on a laptop. The Pi does the sensing.
Everything else runs in four containers. The only thing crossing the Wi-Fi hotspot is
one authenticated, encrypted MQTT connection."

Contents:
`01 Introduction` · `02 Problem` · `03 Materials` · `04 Methods` ·
`05 Deployment` · `06 Results` · `07 Discussion` · `08 Summary` · `09 References`

Steps (sticky scrollytelling):

1. `01 / SENSE`
   "The Pi samples the TC-74 every five seconds. Door and button run on their own
   threads and publish only when something changes."
   Chips: `I²C 0x48`, `5 s loop`, `edge-triggered`

2. `02 / PUBLISH`
   "Each reading becomes a small JSON payload and goes to Mosquitto over TLS on port
   8883. The client [4] verifies the broker's certificate and hostname, then
   authenticates with a password. QoS 2: exactly once [3]."
   Chips: `MQTTS`, `:8883`, `QoS 2`, `TLS`

3. `03 / STORE`
   "A Python subscriber receives the topics, verifies the same CA, and inserts one
   document per message into MongoDB [5]: topic, QoS, parsed payload, receive time."
   Chips: `paho-mqtt`, `iot.messages`, `UTC`

4. `04 / WATCH`
   "Streamlit [6] reads Mongo every five seconds. It queries each topic separately so
   a door event is never buried under a stream of temperature readings."
   Chips: `Streamlit`, `5 s refresh`, `per-topic queries`

Callout:
"Only port 8883 is reachable from the hotspot. MongoDB (27017) and the dashboard (8501)
are bound to 127.0.0.1 — the Pi cannot see them."

## 02 Problem Description

Kicker: `02 / PROBLEM DESCRIPTION`
H2: "A quiet office is not the same as a safe one."

Intro:
"The room has one door, one temperature point and one manual event button. The job is
to answer three questions at a glance — is the door open, how warm is it, and when was
someone last at the button — without shipping the readings to a cloud provider."

### The brief

H3: "Watch one room. Keep the data in it."

"A small office wants a guard view it owns: a live door state, a temperature history,
and a manual event channel. Everything runs on hardware already in the room."

- One Raspberry Pi as the only sensor node
- One laptop as broker, database and dashboard
- One shared hotspot with untrusted devices on it
- No cloud account and no always-on internet dependency

### What has to hold

H3: "Requirements, not wishes."

- Door events must not be lost in a stream of temperature readings
- Every client must prove who it is before publishing
- Traffic must be encrypted and the broker authenticated
- Only the broker may be reachable from the hotspot
- A missing sensor must degrade one card, not the page

Requirement → where it is handled:

| Requirement | Design response | Evidence |
|-------------|-----------------|----------|
| Door state | IR beam on a GPIO input, published on change | §03 wiring · §04 payloads |
| Fresh readings | 5 s temperature loop, per-topic dashboard queries | §06 results |
| Confidential transport | MQTTS on 8883 with CA and hostname verification | §07 discussion |
| Small attack surface | Broker bound to the hotspot; Mongo and Streamlit on localhost | §05 port map |
| Honest failure | Per-card fallbacks; known gaps documented, not hidden | §06 · §07 |

## 03 Materials

Kicker: `03 / MATERIALS & METHODS · MATERIALS`
H2: "Built from parts you can hold."

Intro:
"No proprietary sensor hub. A Pi, three cheap modules, some jumper wires, and a laptop
that already had Docker on it."

BOM:

### Raspberry Pi 3 Model B — `BRAIN / PUBLISHER`
- Wi-Fi, I²C, GPIO
- Python 3 + paho-mqtt
- Reads sensors, builds JSON, publishes over TLS
- The only device on the hotspot

### TC-74 temperature sensor — `I²C / 0x48`
- Integer °C
- I²C1, SDA/SCL
- Every 5 s
- Payload field: `temperature`

### Flying Fish IR obstacle detector — `DOOR BEAM`
- Digital high/low
- Beam broken → `door_open`
- Normally open
- On state change

### Push button — `MANUAL EVENT`
- Digital input
- Press → event
- Edge-triggered
- Payload field: `event`

### Windows laptop — `DOCKER HOST`
- Hotspot: `192.168.137.1`
- broker, subscriber, mongo, dashboard
- Only 8883 exposed
- Receives, stores, visualises

Assembly note:
"The Pi runs the publisher. The laptop runs everything else. The two are joined by one
hotspot and one authenticated, encrypted connection."

Wiring sketch label:
"Logical wiring — not a pinout. Lines that cross without a junction dot are not
connected. Check your board revision before powering up [1]."

Lines: `I²C1 SDA/SCL` · `GPIO IN` · a shared `3V3 / GND` rail connected from the Pi to
each module.

Bench notes strip:
`TC-74 @ 0x48` · `5 s temperature loop` · `door + button on separate threads` ·
`QoS 2` · `JSON payloads`

## 04 Methods · Signal Path

Kicker: `04 / MATERIALS & METHODS · SIGNAL PATH`
H2: "From beam break to dashboard in four hops."

Intro:
"The interesting part is not that it works. It is that every hop is explicit,
inspectable, and replaceable."

Tabs: `01 READ` · `02 PUBLISH` · `03 STORE` · `04 WATCH`

### 01 READ (Pi excerpt)
```python
def read_temperature():
    try:
        buf = bytearray(1)
        i2c.readfrom_into(0x48, buf)
        return int(buf[0])
    except Exception as exc:
        print(f"sensor read failed: {exc}")
        return None

def publish_temperature():
    temp = read_temperature()
    if temp is None:
        time.sleep(5)
        return
    payload = {
        "device": "rpi3b",
        "temperature": temp,
        "unit": "C",
        "timestamp": time.time(),
    }
    client.publish("sensors/office/temperature", json.dumps(payload), qos=2)
```

### 02 PUBLISH (Pi excerpt)
```python
client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="rpi3b-sensor")
client.username_pw_set(BROKER_USER, BROKER_PASS)
client.tls_set(ca_certs=CA_CERT, tls_version=ssl.PROTOCOL_TLS_CLIENT)
client.connect(BROKER_IP, 8883, keepalive=30)
client.loop_start()
```

### 03 STORE (subscriber excerpt)
```python
doc = {
    "topic": msg.topic,
    "qos": msg.qos,
    "payload": _parse_payload(msg.payload),
    "received_at": datetime.now(timezone.utc),
}
_collection().insert_one(doc)
```

### 04 WATCH (dashboard excerpt)
```python
temperature_docs = fetch_documents(TEMPERATURE_ROWS, TOPIC_TEMPERATURE)
door_docs = fetch_documents(DOOR_FETCH_MULTIPLIER * DOOR_EVENTS, TOPIC_DOOR)
button_docs = fetch_documents(BUTTON_PRESSES, TOPIC_BUTTON)
```

### QoS 2 handshake
PUBLISH → PUBREC → PUBREL → PUBCOMP
"Exactly once between client and broker [3]. For a security event, a duplicate is
noise. A missing one is a hole."

### Payload shapes
- `sensors/office/temperature` · every 5 s
  `{"device":"rpi3b","temperature":22,"unit":"C","timestamp":1729082698.2}`
- `sensors/office/door` · on change
  `{"device":"rpi3b","event":"door_open"}`
- `sensors/office/button` · on press
  `{"device":"rpi3b","event":"button_pressed"}`

Callout:
"Why TLS on a LAN? Because the broker is the trust anchor. Without it, anyone on the
hotspot could impersonate the broker or read every reading [2]."

## 05 Deployment

Kicker: `05 / MATERIALS & METHODS · DEPLOYMENT`
H2: "Run it yourself."

Intro:
"One compose file [7], one secret generator, one certificate script [8]. The Pi only
needs the publisher folder and the CA certificate."

Steps:
1. `python scripts/setup_secrets.py` — generates `.env` and the hashed Mosquitto password.
2. `python scripts/make_certs.py` — reissues the broker cert with SANs for `broker`,
   `localhost`, `127.0.0.1` and the hotspot IP.
3. `docker compose up --build` — starts broker, Mongo, subscriber, dashboard.
4. `scp broker/ca.crt pi@<pi-ip>:/home/pi/mqtt/` — give the Pi the CA, never the private key.
5. `uv run python main.py --host 192.168.137.1 --ca ca.crt` — publish from the Pi.
6. `start http://localhost:8501` — open the guard view.

Requirements:
`Docker` · `Python 3` · `uv` · `Raspberry Pi OS` · `Mosquitto 2` · `MongoDB 7` · `Streamlit`

Port map:

| Port | Bound to | Purpose |
|------|----------|---------|
| `8883/tcp` | `192.168.137.1` | MQTTS from the Pi |
| `27017` | `127.0.0.1` | MongoDB, host only |
| `8501` | `127.0.0.1` | Streamlit, host only |

Next upgrades:
`Mongo auth` · `ACLs + separate users` · `Heartbeat watchdog`

Deployment note:
"This is a lab deployment: one broker, one host, one self-signed CA. Production would
need HA, a revocable PKI, and centralised logging."

## 06 Results · Dashboard

Kicker: `06 / RESULTS · DASHBOARD`
H2: "The guard view."

Intro:
"A Streamlit app reads the same Mongo collection and answers three questions at a
glance: How warm is it? Is the door open? When was someone last at the button?"

Screenshot frame / address bar: `localhost:8501`
Frame foot: `REAL CAPTURE · NOT SIMULATED` · `CROP · TOP OF DASHBOARD`

Annotated callouts:
1. "Current state — temperature, door, button. Each card shows freshness, not just a value."
2. "Temperature history — the newest 50 readings with min, average, max and time span."
3. "Door activity — below this crop. Repeated readings collapse into transitions, each with a duration."
4. "Events + raw messages — below this crop. Inspect the exact payload that produced the view."

Data contract:

| Topic | Cadence | Fields | UI |
|-------|---------|--------|----|
| `sensors/office/temperature` | 5 s | `device`, `temperature`, `unit`, `timestamp` | card + line chart |
| `sensors/office/door` | on change | `device`, `event` | door card + timeline |
| `sensors/office/button` | on press | `device`, `event` | last-held card + event log |

Resilience note:
"Per-topic queries. A sparse door event must not be pushed out of the window by
5-second temperature readings. Each card degrades on its own: a missing sensor shows
`—` or `unknown`, not a broken page."

## 07 Discussion · Security

Kicker: `07 / DISCUSSION · SECURITY`
H2: "The threat model is the room."

Intro:
"This is an office monitor on a shared hotspot [8]. The plausible attacker is not a
nation-state. It is someone on the same Wi-Fi, a rogue device pretending to be the
broker, or anyone who can reach an exposed service. The threat list is in §02."

Toggle: `NAIVE BASELINE` / `THIS BUILD`

Rows (naive → this build):
1. Transport — plaintext 1883 → MQTTS 8883, full chain + hostname verification
2. Clients — anonymous allowed → password required for every client
3. Secrets — hard-coded in the repo → random 32-byte password in `.env`; TLS keys kept out of the repo
4. Exposure — broker on `0.0.0.0` → broker on the hotspot only; Mongo and dashboard on `127.0.0.1`
5. Delivery — fire-and-forget → QoS 2 + JSON parsing
6. Mounts — read-write → config, secrets and certs mounted read-only

Summary: "All six baseline weaknesses closed. The remaining gaps are listed below."

Gaps (`<details>`):

1. `HIGH` **No MQTT ACLs.**
   Every authenticated user can publish and subscribe to everything. The Pi and the
   subscriber share one account. Fix: split users and ACL the Pi to its own topics.
2. `HIGH` **MongoDB has no authentication.**
   Anything that reaches 27017 can read the history. Fix: root user +
   `authSource=admin`, drop the published port, use the Docker network.
3. `MEDIUM` **Dashboard has no authentication.**
   Safe while bound to localhost, not safe the moment it is exposed. Fix: auth layer or
   a TLS reverse proxy, keep it local.
4. `MEDIUM` **No watchdog.**
   A dead Pi is indistinguishable from a closed door. Fix: heartbeat topic + alert when
   a topic goes silent.
5. `MEDIUM` **No mTLS or revocation.**
   Password auth only; no per-device certificates, no CRL. Fix: client certs + CRL.
6. `LOW` **Unpinned images, unhardened containers.**
   `eclipse-mosquitto:2` and `mongo:7` with no `read_only`, `cap_drop`, or limits.
   Fix: pin digests and harden.
7. `LOW` **The Pi is still NATed to the internet** by Windows ICS.
   Fix: disable ICS outbound sharing for the hotspot.

Fail-quiet callout:
"The IR detector is normally open: a broken beam reads as OPEN. If the Pi loses power
or Wi-Fi, no new message arrives, and the dashboard keeps showing the last state.
Availability is a security property. A heartbeat is the missing control."

## 08 Summary

Kicker: `08 / SUMMARY`

Big line:
`THE OFFICE IS QUIET.`
`THE SYSTEM IS WATCHING.`

Recap:
`03 sensors` · `01 Pi` · `04 containers` · `01 TLS connection` · `00 cloud services`

Paragraph:
"Three sensors, one Pi, one authenticated broker and a four-container stack add up to a
pipeline small enough to inspect end to end. Every baseline weakness is closed; the
gaps that remain are written down in §07 instead of being hidden."

Paragraph:
"The next iteration is a heartbeat topic, per-device identities and a revocable PKI.
Until then, the system is honest about what it can and cannot see."

Footer:
`BACK TO TOP ↑`
`SOURCE · Office Security / publisher · subscriber · dashboard`
`BUILT WITH · paho-mqtt · Mosquitto · MongoDB · Streamlit · Docker`
`IOT & CYBER SECURITY · OFFICE SECURITY · 2026`

## 09 References

Kicker: `09 / REFERENCES`
H2: "Sources and further reading."

Intro:
"External documentation used while building and hardening the deployment. In-text
citations such as [3] point to the numbered entries below."

1. `[1]` Raspberry Pi Foundation. Raspberry Pi hardware documentation.
   <https://www.raspberrypi.com/documentation/computers/raspberry-pi.html>
2. `[2]` Eclipse Foundation. Eclipse Mosquitto documentation.
   <https://mosquitto.org/documentation/>
3. `[3]` OASIS. MQTT Version 3.1.1 specification.
   <https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html>
4. `[4]` Eclipse Foundation. Eclipse Paho MQTT Python client.
   <https://eclipse.dev/paho/files/python/mqtt/index.html>
5. `[5]` MongoDB, Inc. MongoDB documentation.
   <https://www.mongodb.com/docs/>
6. `[6]` Streamlit. Streamlit documentation.
   <https://docs.streamlit.io/>
7. `[7]` Docker, Inc. Docker Compose documentation.
   <https://docs.docker.com/compose/>
8. `[8]` OpenSSL Project. OpenSSL certificate request documentation.
   <https://docs.openssl.org/master/man1/openssl-req/>

In-text `[n]` citations link to `#ref-n` in the page.