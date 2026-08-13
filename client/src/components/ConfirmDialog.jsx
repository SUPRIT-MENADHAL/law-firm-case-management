import Modal from './Modal.jsx';

const ConfirmDialog = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger }) => (
  <Modal open={open} onClose={onClose} title={title}>
    <p className="text-sm text-ink-700">{message}</p>
    <div className="flex justify-end gap-2 mt-4">
      <button className="btn-secondary" onClick={onClose}>Cancel</button>
      <button className={danger ? 'btn-danger' : 'btn-primary'} onClick={() => { onConfirm(); onClose(); }}>
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
