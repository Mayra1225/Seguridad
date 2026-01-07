-- Insert common threat types
INSERT INTO threats (name, description, type) VALUES
  ('Malware', 'Software malicioso diseñado para dañar o explotar sistemas', 'Technical'),
  ('Phishing', 'Intento de obtener información sensible mediante engaño', 'Human'),
  ('DDoS Attack', 'Ataque de denegación de servicio distribuido', 'Technical'),
  ('Acceso no autorizado', 'Intento de acceder a sistemas sin autorización', 'Human'),
  ('Desastre natural', 'Eventos naturales que pueden afectar la infraestructura', 'Natural'),
  ('Fallo de hardware', 'Fallo en componentes físicos del sistema', 'Technical'),
  ('Error humano', 'Errores cometidos por personal interno', 'Human'),
  ('Robo físico', 'Robo de equipos o dispositivos', 'Physical'),
  ('Ransomware', 'Software que cifra datos y exige rescate', 'Technical'),
  ('Ingeniería social', 'Manipulación psicológica para obtener información', 'Human');

-- Insert common vulnerabilities
INSERT INTO vulnerabilities (name, description, severity) VALUES
  ('Contraseñas débiles', 'Uso de contraseñas fáciles de adivinar', 'High'),
  ('Software sin actualizar', 'Sistemas operativos o aplicaciones desactualizadas', 'High'),
  ('Falta de cifrado', 'Datos sensibles sin cifrar en reposo o en tránsito', 'Critical'),
  ('Configuración incorrecta', 'Sistemas mal configurados que exponen vulnerabilidades', 'Medium'),
  ('Falta de respaldos', 'Ausencia de copias de seguridad de datos críticos', 'High'),
  ('Sin autenticación multifactor', 'Ausencia de MFA en sistemas críticos', 'High'),
  ('Puertos abiertos innecesarios', 'Servicios de red expuestos sin necesidad', 'Medium'),
  ('Falta de monitoreo', 'Ausencia de sistemas de detección de intrusiones', 'Medium'),
  ('Acceso privilegiado sin control', 'Usuarios con permisos excesivos', 'High'),
  ('Sin políticas de seguridad', 'Ausencia de procedimientos documentados', 'Medium');

-- Insert sample ISO 27002:2022 controls
INSERT INTO existing_controls (control_id, name, description, control_type, implementation_status, effectiveness) VALUES
  ('5.1', 'Políticas de seguridad de la información', 'Políticas documentadas y aprobadas por la dirección', 'Preventive', 'Implemented', 4),
  ('5.7', 'Inteligencia de amenazas', 'Recopilación y análisis de información sobre amenazas', 'Detective', 'Partial', 3),
  ('5.10', 'Uso aceptable de la información', 'Reglas para el uso apropiado de la información', 'Preventive', 'Implemented', 4),
  ('8.1', 'Dispositivos de usuario final', 'Protección de dispositivos de usuario', 'Preventive', 'Partial', 3),
  ('8.2', 'Derechos de acceso privilegiados', 'Control de accesos con privilegios elevados', 'Preventive', 'Implemented', 4),
  ('8.3', 'Restricción de acceso a la información', 'Limitación de acceso según necesidad', 'Preventive', 'Implemented', 4),
  ('8.5', 'Autenticación segura', 'Implementación de autenticación robusta', 'Preventive', 'Partial', 3),
  ('8.8', 'Gestión de registros técnicos', 'Registro y monitoreo de actividades del sistema', 'Detective', 'Implemented', 4),
  ('8.10', 'Eliminación de información', 'Procedimientos seguros para eliminar información', 'Preventive', 'Implemented', 3),
  ('8.16', 'Actividades de monitoreo', 'Monitoreo continuo de sistemas y redes', 'Detective', 'Partial', 3);
