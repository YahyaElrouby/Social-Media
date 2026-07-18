import Modal from '../common/Modal';
import UserCard from '../common/UserCard';
import EmptyState from '../common/EmptyState';
import { RiTeamLine } from 'react-icons/ri';

const FollowersModal = ({ isOpen, onClose, users = [], title }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth={480}>
      <div style={{ padding: '8px 0' }}>
        {users.length === 0 ? (
          <EmptyState icon={<RiTeamLine />} title="Nobody here yet" />
        ) : (
          users.map((u) => (
            <div key={u._id} style={{ borderBottom: '1px solid var(--border-color)', padding: '4px 16px' }}>
              <UserCard user={u} showBio={false} />
            </div>
          ))
        )}
      </div>
    </Modal>
  );
};

export default FollowersModal;
