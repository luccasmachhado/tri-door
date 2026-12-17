#include <WiFi.h>
#include <PubSubClient.h>
#include "secrets.h"

#define DEVICE_ID 1

#define TRIG 5
#define ECHO 18
#define BUZZER 19

// Limite para detectar porta aberta
#define LIMITE_ABERTO 20.00

// Configurações Wi-Fi
const char* ssid = WIFI_SSID;
const char* password = WIFI_PASSWORD;

// Configurações MQTT
const char* mqtt_server = MQTT_SERVER;
const int mqtt_port = 1883;
const char* mqtt_user = MQTT_USER;
const char* mqtt_pass = MQTT_PASS;

// Tópicos MQTT
const char* topico_envio = "home/command";
const char* topico_resposta = "home/command/reply";

const char* topico_status = "home/device/1/status";

// Mensagens de disponibilidade
const char* mensagem_online =
  "{\"deviceID\":1,\"status\":\"online\"}";

const char* mensagem_offline =
  "{\"deviceID\":1,\"status\":\"offline\"}";

WiFiClient espClient;
PubSubClient client(espClient);

// ------------------------------------
// CALLBACK MQTT
// ------------------------------------

void callback(char* topic, byte* payload, unsigned int length) {

  Serial.print("Resposta RPC do NestJS [");
  Serial.print(topic);
  Serial.print("]: ");

  String resposta;

  for (unsigned int i = 0; i < length; i++) {
    resposta += (char)payload[i];
  }

  Serial.println(resposta);
}

// ------------------------------------
// VARIÁVEIS DO SENSOR
// ------------------------------------

unsigned long duracao;
float distancia;

// Controle de estado da porta
bool estadoAtualAberta = false;
bool ultimoEstadoEnviado = false;

// Controle do primeiro estado detectado
bool primeiraLeitura = true;
bool estadoAnteriorBuzzer = false;

// Controle de envio MQTT
unsigned long ultimoEnvio = 0;
const unsigned long INTERVALO_ENVIO = 1000;

// ------------------------------------
// BUZZER
// ------------------------------------

// Um toque quando a porta abrir
void tocarUmaVez() {

  tone(BUZZER, 1000);
  delay(250);
  noTone(BUZZER);

}

// Dois toques quando a porta fechar
void tocarDuasVezes() {

  for (int i = 0; i < 2; i++) {

    tone(BUZZER, 1000);
    delay(150);

    noTone(BUZZER);
    delay(150);

  }

}

// ------------------------------------
// CONEXÃO WI-FI
// ------------------------------------

void setup_wifi() {

  Serial.print("Conectando ao Wi-Fi");

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWi-Fi conectado!");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());

}

// ------------------------------------
// RECONEXÃO MQTT
// ------------------------------------


void reconnect() {

  while (!client.connected()) {

    Serial.print("Conectando ao Mosquitto...");

    if (client.connect(
      "ESP32_Sensor_Porta",
      mqtt_user,
      mqtt_pass,
      topico_status,
      1,
      true,
      mensagem_offline
    )) {

      Serial.println(" Conectado!");

      // Inscreve no tópico de resposta RPC
      client.subscribe(topico_resposta);

      // Publica estado online
      client.publish(
        topico_status,
        mensagem_online,
        true
      );

      Serial.println("Dispositivo ONLINE!");

    } else {

      Serial.print(" Falha (rc=");
      Serial.print(client.state());
      Serial.println("). Tentando em 5 segundos...");

      delay(5000);

    }
  }
}

void desconectarMQTT() {

  if (client.connected()) {

    // Informa que o dispositivo está offline
    client.publish(
      topico_status,
      mensagem_offline,
      true
    );

    client.loop();

    // Encerra a conexão normalmente
    client.disconnect();

    Serial.println("Dispositivo desconectado!");
  }
}

// ------------------------------------
// ENVIO DA DISTÂNCIA MQTT
// ------------------------------------

void enviarDistanciaMQTT(float dist, int deviceID) {

  String payload = String(dist, 2) + "," + String(deviceID);

  if (client.publish(topico_envio, payload.c_str())) {

    Serial.print("Distância enviada ao NestJS: ");
    Serial.print(payload);
    Serial.println(" cm");

  } else {

    Serial.println("Erro ao publicar distância MQTT.");

  }
}

// ------------------------------------
// CONFIGURAÇÃO INICIAL
// ------------------------------------

void setup() {

  Serial.begin(115200);

  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);

  digitalWrite(TRIG, LOW);
  digitalWrite(BUZZER, LOW);

  setup_wifi();

  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
  client.setBufferSize(512);

  Serial.println("Sistema iniciado!");

}

// ------------------------------------
// LOOP PRINCIPAL
// ------------------------------------

void loop() {

  // Verifica conexão MQTT
  if (!client.connected()) {
    reconnect();
  }

  client.loop();

  // Dispara o sensor ultrassônico
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);

  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);

  digitalWrite(TRIG, LOW);

  // Captura o retorno do sensor
  duracao = pulseIn(ECHO, HIGH, 30000);

  if (duracao > 0) {

    // Calcula distância em centímetros
    distancia = duracao * 0.0343 / 2;

    // Detecta estado da porta
    if (distancia > LIMITE_ABERTO) {

      estadoAtualAberta = true;

    } else {

      estadoAtualAberta = false;

    }

    // ------------------------------------
    // DETECÇÃO DE MUDANÇA E BUZZER
    // ------------------------------------

    if (primeiraLeitura) {

      // Define o estado inicial sem emitir aviso
      estadoAnteriorBuzzer = estadoAtualAberta;
      primeiraLeitura = false;

    } else if (estadoAtualAberta != estadoAnteriorBuzzer) {

      if (estadoAtualAberta) {

        Serial.println("PORTA ABRIU - UM TOQUE");
        tocarUmaVez();

      } else {

        Serial.println("PORTA FECHOU - DOIS TOQUES");
        tocarDuasVezes();

      }

      estadoAnteriorBuzzer = estadoAtualAberta;

    }

    // ------------------------------------
    // CONTROLE DE PUBLICAÇÃO MQTT
    // ------------------------------------

    unsigned long agora = millis();

    if (
      estadoAtualAberta != ultimoEstadoEnviado ||
      (agora - ultimoEnvio >= INTERVALO_ENVIO)
    ) {

      Serial.print("Distância: ");
      Serial.print(distancia);
      Serial.print(" cm | ");

      Serial.println(
        estadoAtualAberta ? "PORTA ABERTA!" : "PORTA FECHADA!"
      );

      // Envia a distância e o ID
      enviarDistanciaMQTT(distancia, DEVICE_ID);

      ultimoEstadoEnviado = estadoAtualAberta;
      ultimoEnvio = agora;

    }

  } else {

    Serial.println("Falha na leitura do sensor.");

  }

  delay(100);

}