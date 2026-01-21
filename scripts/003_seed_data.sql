INSERT INTO threats (name, description, type) VALUES
('Malware','Software malicioso','Technical'),
('Phishing','Ingeniería social','Human'),
('DDoS','Ataque de denegación','Technical'),
('Acceso no autorizado','Intrusión','Human'),
('Desastre natural','Evento natural','Natural');

INSERT INTO vulnerabilities (name, description, severity) VALUES
('Contraseñas débiles','Mala práctica','High'),
('Software desactualizado','Riesgo de exploits','High'),
('Falta de cifrado','Datos expuestos','Critical');

INSERT INTO existing_controls (control_id, name, description, control_type, implementation_status, effectiveness) VALUES
('5.1','Políticas de seguridad','Políticas documentadas','Preventive','Implemented',4),
('8.5','Autenticación segura','MFA','Preventive','Partial',3),
('8.8','Monitoreo','Logs','Detective','Implemented',4);

