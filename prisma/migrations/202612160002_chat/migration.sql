ALTER TABLE conversations
  ADD COLUMN last_guest_utc DATETIME(3) NULL,
  ADD COLUMN last_reply_utc DATETIME(3) NULL,
  ADD COLUMN last_note_utc DATETIME(3) NULL,
  ADD COLUMN updated_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN accepted_version VARCHAR(191) NULL,
  ADD COLUMN callback_enc LONGBLOB NULL,
  ADD COLUMN callback_due_utc DATETIME(3) NULL,
  ADD INDEX conversations_closed_utc_updated_utc_idx (closed_utc,updated_utc);
ALTER TABLE messages ADD INDEX messages_conversation_id_created_utc_idx (conversation_id,created_utc);
ALTER TABLE attachments ADD COLUMN data_enc MEDIUMBLOB NULL;
ALTER TABLE deliveries MODIFY COLUMN appointment_id CHAR(36) NULL, ADD COLUMN chat_message_id CHAR(36) NULL;
INSERT INTO settings(id,name,value,updated_utc) VALUES (UUID(),'chat',JSON_OBJECT('mode','away','until',0,'reply','','answers',JSON_OBJECT()),UTC_TIMESTAMP(3));
