import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
const images = [
    "/images/campus.jpg",
    "/images/students.jpg",
    "/images/learning.jpg"
];

function HomePage() {

    const [currentImage, setCurrentImage] = useState(0);
const navigate = useNavigate();
    useEffect(() => {

        const interval = setInterval(() => {

            setCurrentImage((previousImage) =>
                (previousImage + 1) % images.length
            );

        }, 5000);

        return () => clearInterval(interval);

    }, []);

    return (
        <div className="home-page">

            <section className="hero">

                <img
                    src={images[currentImage]}
                    alt="E-Learning students"
                    className="hero-image"
                />

                <div className="hero-content">

                    <h1>Welcome to E-Learning</h1>

                    <p>
                        Learn new skills and improve your knowledge
                        from anywhere.
                    </p>
<button onClick={() => navigate("/courses")}>
    Explore Courses
</button>

                </div>

            </section>

        </div>
    );
}

export default HomePage;