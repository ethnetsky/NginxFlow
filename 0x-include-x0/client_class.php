<?php
class ClientManager {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Obtener todos los clientes para llenar la tabla
    public function getAllClients() {
        $stmt = $this->pdo->query("SELECT * FROM clientes ORDER BY creado_el DESC");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // FUNCIÓN CLAVE: Evitar duplicados antes de insertar
    public function isDomainAvailable($dominio) {
        $stmt = $this->pdo->prepare("SELECT id FROM clientes WHERE dominio_principal = :dominio LIMIT 1");
        $stmt->execute(['dominio' => $dominio]);
        return $stmt->rowCount() === 0; // Devuelve true si está disponible, false si ya existe
    }

    // Guardar un nuevo cliente
    public function addClient($data) {
        if (!$this->isDomainAvailable($data['dominio_principal'])) {
            throw new Exception("El dominio ya está registrado en el sistema.");
        }

        // Lógica del INSERT aquí...
    }
}