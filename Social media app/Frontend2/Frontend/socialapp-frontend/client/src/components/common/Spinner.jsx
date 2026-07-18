const Spinner = ({ size = 40, center = false }) => {
  const el = (
    <div
      className="spinner"
      style={{ width: size, height: size, borderWidth: size > 30 ? 3 : 2 }}
    />
  );

  if (center) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
        {el}
      </div>
    );
  }

  return el;
};

export default Spinner;
